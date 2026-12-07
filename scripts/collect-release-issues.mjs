#!/usr/bin/env node
// Collects the issues that a release will cover, by walking the merged pull
// requests since the last v* tag and resolving what each one closed.
//
// Why this exists: release notes should describe delivered work, and the
// board's closed issues are the record of that. But "closed since the last
// tag" is the wrong query — it sweeps in issues closed as duplicates, as
// won't-do, or by hand during triage, none of which shipped. The honest
// question is "which issues were closed *by a pull request that actually
// merged into this release*", and that is what this script answers.
//
// Resolving issue <-> pull request links is the fiddly part. GitHub's REST API
// does not expose the link directly, and scraping "Closes #N" out of pull
// request bodies misses links made through the UI and mis-fires on prose. The
// GraphQL `closingIssuesReferences` connection is the authoritative source, so
// that is what this uses.
//
// This script only reports. It does not write release notes, choose a version,
// or touch the changelog — the cut-release skill does that, using this
// as its evidence.
//
// Usage:
//   node scripts/collect-release-issues.mjs [--json] [--since <tag>]
//   node scripts/collect-release-issues.mjs --help
//
// Requires the `gh` CLI, authenticated.

import { execFileSync } from "node:child_process";

const args = process.argv.slice(2);

if (args.includes("--help") || args.includes("-h")) {
  console.log(
    [
      "Collects issues covered by the next release, via merged pull requests.",
      "",
      "Usage:",
      "  node scripts/collect-release-issues.mjs [options]",
      "",
      "Options:",
      "  --json          Emit machine-readable JSON instead of a summary.",
      "  --since <tag>   Start from this tag instead of the most recent v* tag.",
      "  --help          Show this message.",
      "",
      "With no previous v* tag, the whole history is considered — which is",
      "the correct behaviour for a first release.",
    ].join("\n"),
  );
  process.exit(0);
}

const asJson = args.includes("--json");
const sinceFlagIndex = args.indexOf("--since");
const explicitSince = sinceFlagIndex !== -1 ? args[sinceFlagIndex + 1] : null;

function fail(message, detail = "") {
  console.error(`collect-release-issues: ${message}`);
  if (detail) console.error(detail);
  process.exit(1);
}

function run(command, commandArgs) {
  return execFileSync(command, commandArgs, { encoding: "utf8" }).trim();
}

// As `run`, but discards stderr. Used for probes that are expected to fail
// (e.g. `git describe` before the first tag exists), where git's own error
// text on the terminal would be misleading noise.
function probe(command, commandArgs) {
  return execFileSync(command, commandArgs, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  }).trim();
}

// --- work out the commit range ----------------------------------------------

let sinceTag = explicitSince;

if (!sinceTag) {
  try {
    sinceTag = probe("git", ["describe", "--tags", "--abbrev=0", "--match", "v*"]);
  } catch {
    // No tag yet. This is a first release; consider the whole history.
    sinceTag = null;
  }
}

const range = sinceTag ? `${sinceTag}..HEAD` : "HEAD";

// --- find candidate pull request numbers ------------------------------------

let commitSubjects;
try {
  commitSubjects = run("git", ["log", range, "--format=%s"]).split("\n").filter(Boolean);
} catch {
  fail(`could not read git history for range "${range}" — is "${sinceTag}" a real tag?`);
}

// Squash merges leave "(#123)" on the subject; merge commits leave
// "Merge pull request #123 from ...". Collect both, then let the API tell us
// which numbers are genuinely pull requests.
const prNumbers = new Set();
for (const subject of commitSubjects) {
  const squash = subject.match(/\(#(\d+)\)\s*$/);
  if (squash) prNumbers.add(Number(squash[1]));

  const merge = subject.match(/^Merge pull request #(\d+)\b/);
  if (merge) prNumbers.add(Number(merge[1]));
}

if (prNumbers.size === 0) {
  const message = sinceTag
    ? `No merged pull requests found since ${sinceTag}. There may be nothing to release.`
    : "No merged pull requests found in history. There may be nothing to release.";
  if (!asJson) console.log(message);
}

// --- resolve each pull request's closed issues ------------------------------

const query = `
  query($owner: String!, $repo: String!, $pr: Int!) {
    repository(owner: $owner, name: $repo) {
      pullRequest(number: $pr) {
        number
        title
        merged
        closingIssuesReferences(first: 20) {
          nodes {
            number
            title
            state
            labels(first: 20) { nodes { name } }
          }
        }
      }
    }
  }
`;

const pullRequests = [];
const issuesByNumber = new Map();

if (prNumbers.size > 0) {
  let nameWithOwner;
  try {
    nameWithOwner = JSON.parse(run("gh", ["repo", "view", "--json", "nameWithOwner"]))
      .nameWithOwner;
  } catch {
    fail("could not determine the repository via `gh repo view` — is gh authenticated?");
  }

  const [owner, repo] = nameWithOwner.split("/");

  for (const pr of [...prNumbers].sort((a, b) => a - b)) {
    let response;
    try {
      response = run("gh", [
        "api",
        "graphql",
        "-f",
        `query=${query}`,
        "-f",
        `owner=${owner}`,
        "-f",
        `repo=${repo}`,
        "-F",
        `pr=${pr}`,
      ]);
    } catch (error) {
      const detail = (error.stderr || error.message || "").toString().trim();
      fail(`could not resolve commit reference #${pr} via GitHub GraphQL`, detail);
    }

    let payload;
    try {
      payload = JSON.parse(response);
    } catch (error) {
      fail(`GitHub returned invalid JSON while resolving commit reference #${pr}`, error.message);
    }

    if (payload.errors?.length) {
      fail(
        `GitHub could not resolve commit reference #${pr} via GraphQL`,
        payload.errors.map((item) => item.message).join("\n"),
      );
    }

    const node = payload?.data?.repository?.pullRequest;
    if (!node || !node.merged) continue;

    pullRequests.push({ number: node.number, title: node.title });

    for (const issue of node.closingIssuesReferences.nodes) {
      if (issue.state !== "CLOSED") continue;
      issuesByNumber.set(issue.number, {
        number: issue.number,
        title: issue.title,
        labels: issue.labels.nodes.map((l) => l.name),
        viaPullRequest: node.number,
      });
    }
  }
}

// --- group by type label ----------------------------------------------------

// Keep a Changelog's section names, keyed off this repository's type: labels.
const SECTION_BY_TYPE = {
  "type: feature": "Added",
  "type: bug": "Fixed",
};

const issues = [...issuesByNumber.values()].sort((a, b) => a.number - b.number);

const grouped = { Added: [], Fixed: [], Uncategorised: [] };

for (const issue of issues) {
  const typeLabel = issue.labels.find((l) => l.startsWith("type: "));
  const section = SECTION_BY_TYPE[typeLabel] ?? "Uncategorised";
  grouped[section].push(issue);
}

// --- find closed issues that no merged pull request accounts for ------------

// The "closed by a merged pull request" rule is the right default: it keeps
// duplicates and won't-do issues out of the notes. But it has a real blind
// spot — an issue closed by hand still represents delivered work. A feature
// issue closed manually after QA sign-off is the obvious case, and silently
// dropping it would leave the headline item missing from its own release.
//
// So rather than choose for the human, report the gap and make them decide.
function closedIssuesWithoutPullRequest() {
  let sinceIso = null;
  if (sinceTag) {
    try {
      sinceIso = probe("git", ["log", "-1", "--format=%cI", sinceTag]);
    } catch (error) {
      const detail = (error.stderr || error.message || "").toString().trim();
      fail(
        `could not determine the date of ${sinceTag}; cannot safely filter unlinked issues`,
        detail,
      );
    }
  }

  let closed;
  try {
    closed = JSON.parse(
      run("gh", [
        "issue",
        "list",
        "--state",
        "closed",
        "--limit",
        "200",
        "--json",
        "number,title,labels,closedAt",
      ]),
    );
  } catch (error) {
    const detail = (error.stderr || error.message || "").toString().trim();
    fail(
      "could not list closed issues via `gh issue list` — install and authenticate gh, then retry",
      detail,
    );
  }

  return closed
    .filter((issue) => !issuesByNumber.has(issue.number))
    .filter((issue) => !sinceIso || (issue.closedAt && issue.closedAt >= sinceIso))
    .map((issue) => ({
      number: issue.number,
      title: issue.title,
      labels: issue.labels.map((l) => l.name),
    }))
    .sort((a, b) => a.number - b.number);
}

const unlinked = closedIssuesWithoutPullRequest();

// --- suggest a bump level ---------------------------------------------------

// A suggestion only. The skill presents it to the human, who decides — this
// cannot see whether a change was breaking, so it deliberately never proposes
// "major".
const suggestedBump =
  grouped.Added.length > 0
    ? "minor"
    : grouped.Fixed.length > 0
      ? "patch"
      : "none";

// --- output -----------------------------------------------------------------

if (asJson) {
  console.log(
    JSON.stringify(
      { sinceTag, range, suggestedBump, pullRequests, grouped, unlinked },
      null,
      2,
    ),
  );
  process.exit(0);
}

console.log(
  `Range:            ${sinceTag ? `${sinceTag}..HEAD` : "whole history (no previous tag)"}`,
);
console.log(`Merged PRs:       ${pullRequests.length}`);
console.log(`Issues delivered: ${issues.length}`);
console.log(`Suggested bump:   ${suggestedBump} (a suggestion only — never proposes major)`);
console.log("");

for (const [section, entries] of Object.entries(grouped)) {
  if (entries.length === 0) continue;
  console.log(`### ${section}`);
  for (const issue of entries) {
    console.log(`- ${issue.title} (#${issue.number}) [via PR #${issue.viaPullRequest}]`);
  }
  console.log("");
}

if (grouped.Uncategorised.length > 0) {
  console.log(
    "Note: the issues under Uncategorised carry no recognised `type:` label. " +
      "Decide where each belongs before writing the notes — do not drop them silently.",
  );
  console.log("");
}

if (unlinked.length > 0) {
  console.log("### Closed, but not linked to a merged pull request");
  console.log(
    "Whether these shipped is a judgement call. An issue closed by hand after " +
      "QA sign-off belongs in the notes; one closed as a duplicate or won't-do " +
      "does not. Decide each explicitly — none is included automatically.",
  );
  console.log("");
  for (const issue of unlinked) {
    const type = issue.labels.find((l) => l.startsWith("type: ")) ?? "no type label";
    console.log(`- ${issue.title} (#${issue.number}) [${type}]`);
  }
}

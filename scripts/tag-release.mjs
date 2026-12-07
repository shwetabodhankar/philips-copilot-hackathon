#!/usr/bin/env node
// Pushes a release tag after showing a human exactly what the workflow will
// attempt to publish and making them confirm it.
//
// Why this exists: pushing the tag triggers .github/workflows/release.yml.
// Everything before it — the version bump, the notes, the pull request — is
// reversible. The tag push is not a published release: the workflow must still
// pass its gates before the release exists. That step deserves more ceremony
// than three commands pasted from a chat window, and it deserves to show the
// human what the workflow will attempt to publish rather than assuming they
// remember.
//
// It replaces this sequence, which was the previous handback:
//
//   git fetch origin main
//   git tag vX.Y.Z origin/main
//   git push origin vX.Y.Z
//
// and improves on it in three ways. It reads the version from origin/main
// rather than trusting the local working tree, which may be stale or sitting on
// a feature branch. It refuses to tag a commit whose VERSION and CHANGELOG do
// not agree with each other, catching the mistake locally instead of letting
// the release workflow fail after the tag is already public. And it never needs
// main checked out, which matters because this repository is routinely used
// with worktrees, where `git checkout main` fails outright.
//
// On the interactive requirement: this script refuses to tag unless it is
// attached to a terminal. That is deliberate, and it is the only part of the
// release path that actually enforces human presence rather than merely asking
// for it. An automation harness can pass any confirmation flag you invent, so a
// flag proves nothing; a terminal is a property of how the process was started.
// It is not perfect — a determined caller can allocate a pty — but it is an
// honest obstacle rather than a decorative one. Agents should use --check,
// which does every verification and stops short of tagging.
//
// Usage:
//   node scripts/tag-release.mjs [--check] [--remote <name>]
//   node scripts/tag-release.mjs --help

import { execFileSync } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

function fail(message, ...hints) {
  console.error(`tag-release: ${message}`);
  for (const hint of hints) console.error(`  ${hint}`);
  process.exit(1);
}

function git(args, { allowFailure = false } = {}) {
  try {
    return execFileSync("git", args, {
      cwd: repoRoot,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
  } catch (error) {
    if (allowFailure) return null;
    const detail = (error.stderr || error.message || "").toString().trim();
    fail(`git ${args.join(" ")} failed`, detail);
  }
}

function printHelp() {
  console.log(
    [
      "Tags a merged release on origin/main and pushes the tag.",
      "",
      "Usage:",
      "  node scripts/tag-release.mjs [--check] [--remote <name>]",
      "",
      "Options:",
      "  --check          Run every verification, print the plan, tag nothing.",
      "                   Always safe, and the only supported mode for agents.",
      "  --remote <name>  Remote to read and push to. Defaults to origin.",
      "  --help           Show this message.",
      "",
      "The version is read from VERSION on the remote's main branch, not from",
      "your working tree, so it does not matter which branch you are on and",
      "main does not need to be checked out.",
      "",
      "Tagging requires a terminal. Without one the script reports what should",
      "happen and exits without tagging.",
    ].join("\n"),
  );
}

// --- argument parsing -------------------------------------------------------

const args = process.argv.slice(2);

if (args.includes("--help") || args.includes("-h")) {
  printHelp();
  process.exit(0);
}

const checkOnly = args.includes("--check");

const remoteFlagIndex = args.indexOf("--remote");
if (remoteFlagIndex !== -1 && !args[remoteFlagIndex + 1]) {
  fail("--remote needs a value, e.g. --remote origin");
}
const remote = remoteFlagIndex === -1 ? "origin" : args[remoteFlagIndex + 1];

const known = new Set(["--check", "--remote", remote, "--help", "-h"]);
const unknown = args.filter((a) => a.startsWith("-") && !known.has(a));
if (unknown.length > 0) {
  fail(`unknown option ${unknown[0]} (see --help)`);
}

// --- gather the facts from the remote ---------------------------------------

console.log(`Fetching ${remote}/main ...`);
git(["fetch", "--no-tags", remote, "main"]);

const mainRef = `${remote}/main`;
const sha = git(["rev-parse", "FETCH_HEAD^{commit}"]);
const shortSha = sha.slice(0, 7);

const version = git(["show", `${sha}:VERSION`]).trim();
if (!/^\d+\.\d+\.\d+$/.test(version)) {
  fail(
    `VERSION on ${mainRef} contains "${version}", which is not a bare x.y.z version`,
    "The release workflow requires a plain semantic version, e.g. 1.2.0.",
  );
}

const tag = `v${version}`;

// --- refuse to tag something that is already tagged -------------------------

const remoteTag = git(["ls-remote", "--tags", remote, `refs/tags/${tag}`]);

if (remoteTag) {
  fail(
    `${tag} already exists on ${remote}`,
    "That version may already have been published, or a previous remote attempt may have failed.",
    `If the release workflow failed, delete the remote tag with: git push ${remote} :refs/tags/${tag}`,
    "To release new work instead: bump the version and merge that first.",
  );
}

const localTag = git(["rev-parse", "--verify", "--quiet", `refs/tags/${tag}`], {
  allowFailure: true,
});

if (localTag) {
  const localTagCommit = git(
    ["rev-parse", "--verify", "--quiet", `refs/tags/${tag}^{commit}`],
    { allowFailure: true },
  );

  if (!localTagCommit) {
    fail(
      `${tag} already exists locally but does not point to a commit`,
      `Remove the invalid local tag with: git tag -d ${tag}`,
    );
  }

  if (localTagCommit === sha) {
    fail(
      `${tag} already exists locally and points at the release commit ${shortSha}`,
      `If this was a failed local attempt, remove it with: git tag -d ${tag}`,
    );
  }

  fail(
    `${tag} already exists locally and points at a different commit (${localTagCommit.slice(0, 7)}); release commit is ${shortSha}`,
    `If this was a failed local attempt, remove it with: git tag -d ${tag}`,
  );
}

// --- confirm the changelog agrees with the version --------------------------

// Read the changelog from the remote branch for the same reason as VERSION:
// the working tree is not necessarily what is about to be released.
const changelog = git(["show", `${sha}:CHANGELOG.md`]);

const headingPattern = new RegExp(
  `^## \\[${version.replace(/\./g, "\\.")}\\](?: - \\S+)?\\s*$`,
  "m",
);
const headingMatch = headingPattern.exec(changelog);

if (!headingMatch) {
  fail(
    `CHANGELOG.md on ${mainRef} has no section for ${version}`,
    "VERSION and CHANGELOG.md disagree, so the release workflow would fail",
    "after the tag was already public. Has the release pull request been merged?",
  );
}

const restOfChangelog = changelog.slice(headingMatch.index + headingMatch[0].length);
const nextHeading = restOfChangelog.search(/^## /m);
const linkBlock = restOfChangelog.search(/^\[[^\]]+\]: https?:/m);
const boundaries = [nextHeading, linkBlock].filter((o) => o !== -1);
const notes = restOfChangelog
  .slice(0, boundaries.length > 0 ? Math.min(...boundaries) : restOfChangelog.length)
  .trim();

if (notes.length === 0) {
  fail(
    `the CHANGELOG.md section for ${version} is empty`,
    "The release workflow refuses to publish a release with no notes.",
  );
}

// --- show the human exactly what they are about to publish ------------------

const subject = git(["log", "-1", "--format=%s", sha]);
const author = git(["log", "-1", "--format=%an", sha]);
const when = git(["log", "-1", "--format=%ad", "--date=short", sha]);

console.log("");
console.log("──────────────────────────────────────────────────────────");
console.log(` About to release ${tag}`);
console.log("──────────────────────────────────────────────────────────");
console.log(` Commit   ${shortSha}  ${subject}`);
console.log(` Authored ${author} on ${when}`);
console.log(` Branch   ${mainRef}`);
console.log("");
console.log(" Release notes that will be published:");
console.log("");
for (const line of notes.split("\n")) console.log(`   ${line}`);
console.log("──────────────────────────────────────────────────────────");
console.log("");

// --- stop here in check mode, or when nobody is watching --------------------

if (checkOnly) {
  console.log(`Checks passed. ${tag} is ready to be released.`);
  console.log("");
  console.log("Nothing was tagged: --check never tags.");
  console.log("After the release pull request is merged, a human runs this in their own terminal:");
  console.log("");
  console.log("  node scripts/tag-release.mjs");
  console.log("");
  process.exit(0);
}

if (!process.stdin.isTTY) {
  console.error("tag-release: refusing to tag without a terminal.");
  console.error("");
  console.error("  Pushing this tag publishes the release, so it needs a person");
  console.error("  present rather than a process. Run the command again from your");
  console.error("  own terminal, or use --check to verify without tagging.");
  process.exit(1);
}

// --- confirm, then tag ------------------------------------------------------

// Typing the version rather than "y" is deliberate: it is the one number that
// must be right, so make the human read it back.
const rl = createInterface({ input: process.stdin, output: process.stdout });

let answer;
try {
  answer = (await rl.question(`Type ${version} to publish this release: `)).trim();
} catch {
  // Ctrl+C, Ctrl+D or a closed stdin. Treat every one of them as "no": the
  // safe reading of an interrupted release confirmation is that it was not
  // given. Say so plainly rather than letting a stack trace leave the human
  // unsure whether a tag was pushed.
  answer = null;
} finally {
  rl.close();
}

if (answer === null) {
  console.log("");
  console.log("Cancelled — confirmation was interrupted.");
  console.log("Nothing was tagged or pushed.");
  process.exit(1);
}

if (answer !== version) {
  console.log("");
  console.log(`Cancelled — you typed "${answer}", not "${version}".`);
  console.log("Nothing was tagged or pushed.");
  process.exit(1);
}

console.log("");
if (localTag === sha) {
  console.log(`Local tag ${tag} already points at ${shortSha}; reusing it.`);
} else {
  git(["tag", "-a", tag, sha, "-m", `Release ${tag}`]);
  console.log(`Created ${tag} at ${shortSha}`);
}

git(["push", remote, `refs/tags/${tag}`]);
console.log(`Pushed ${tag} to ${remote}`);

// --- tell them it is not finished yet ---------------------------------------

console.log("");
console.log("The release workflow is triggered, but the release is not published.");
console.log("It still has to pass its checks and the test suite.");
console.log("");

const runUrl = (() => {
  try {
    return execFileSync(
      "gh",
      ["run", "list", "--workflow=release.yml", "--limit", "1", "--json", "url", "--jq", ".[0].url"],
      { cwd: repoRoot, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    ).trim();
  } catch {
    return null; // gh missing or not authenticated; the commands below still work.
  }
})();

if (runUrl) console.log(`  Watch it:  ${runUrl}`);
console.log(`  Or run:    gh run watch --exit-status $(gh run list --workflow=release.yml --limit 1 --json databaseId --jq '.[0].databaseId')`);
console.log(`  Confirm:   gh release view ${tag}`);
console.log("");
console.log(`Until 'gh release view ${tag}' returns a release, ${version} is tagged but not released.`);
console.log("If the run fails, delete the local and remote tags before retrying:");
console.log(`  git tag -d ${tag}`);
console.log(`  git push ${remote} :refs/tags/${tag}`);

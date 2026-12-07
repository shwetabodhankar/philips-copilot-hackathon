import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import test from "node:test";

const scriptSource = new URL("./collect-release-issues.mjs", import.meta.url);

function git(cwd, args, env = {}) {
  return execFileSync("git", args, { cwd, env: { ...process.env, ...env }, encoding: "utf8" }).trim();
}

function makeFixture(t, { subject, failGh = false, failGraphql = false }) {
  const directory = mkdtempSync(join(tmpdir(), "collect-release-issues-test-"));
  t.after(() => rmSync(directory, { recursive: true, force: true }));

  const repository = join(directory, "repository");
  const binaries = join(directory, "bin");
  mkdirSync(repository);
  mkdirSync(binaries);
  git(directory, ["init", "--quiet", "--initial-branch=main", repository]);
  git(repository, ["config", "user.name", "Release Test"]);
  git(repository, ["config", "user.email", "release-test@example.com"]);
  writeFileSync(join(repository, "base.txt"), "baseline\n");
  git(repository, ["add", "base.txt"]);
  git(repository, ["commit", "--quiet", "-m", "Baseline"], {
    GIT_AUTHOR_DATE: "2020-01-01T00:00:00Z",
    GIT_COMMITTER_DATE: "2020-01-01T00:00:00Z",
  });
  git(repository, ["tag", "v1.0.0"]);

  if (subject) {
    writeFileSync(join(repository, "change.txt"), "release work\n");
    git(repository, ["add", "change.txt"]);
    git(repository, ["commit", "--quiet", "-m", subject], {
      GIT_AUTHOR_DATE: "2020-02-01T00:00:00Z",
      GIT_COMMITTER_DATE: "2020-02-01T00:00:00Z",
    });
  }

  mkdirSync(join(repository, "scripts"));
  writeFileSync(
    join(repository, "scripts", "collect-release-issues.mjs"),
    readFileSync(scriptSource, "utf8"),
  );

  const ghPath = join(binaries, "gh");
  writeFileSync(
    ghPath,
    `#!/usr/bin/env node
const args = process.argv.slice(2);
if (process.env.GH_TEST_FAIL === "1") {
  console.error("authentication required");
  process.exit(1);
}
if (args[0] === "repo" && args[1] === "view") {
  console.log(JSON.stringify({ nameWithOwner: "example/repo" }));
} else if (args[0] === "api" && args[1] === "graphql") {
  if (process.env.GH_TEST_FAIL_GRAPHQL === "1") {
    console.error("GraphQL service unavailable");
    process.exit(1);
  }
  const pr = Number(args.find((value) => value.startsWith("pr=")).slice(3));
  console.log(JSON.stringify({
    data: { repository: { pullRequest: {
      number: pr,
      title: "Deliver customer change",
      merged: true,
      closingIssuesReferences: { nodes: [{
        number: 10,
        title: "Customer-facing capability",
        state: "CLOSED",
        labels: { nodes: [{ name: "type: feature" }] }
      }] }
    } } }
  }));
} else if (args[0] === "issue" && args[1] === "list") {
  console.log(process.env.GH_TEST_ISSUES || "[]");
} else {
  console.error("Unexpected gh arguments: " + args.join(" "));
  process.exit(1);
}
`,
  );
  chmodSync(ghPath, 0o755);

  return { directory, repository, binaries, failGh, failGraphql };
}

function runCollector(fixture, issues = []) {
  return spawnSync(
    process.execPath,
    ["scripts/collect-release-issues.mjs", "--json"],
    {
      cwd: fixture.repository,
      encoding: "utf8",
      env: {
        ...process.env,
        PATH: `${fixture.binaries}${delimiter}${process.env.PATH}`,
        GH_TEST_ISSUES: JSON.stringify(issues),
        GH_TEST_FAIL: fixture.failGh ? "1" : "0",
        GH_TEST_FAIL_GRAPHQL: fixture.failGraphql ? "1" : "0",
      },
    },
  );
}

test("JSON includes delivered PR issues and closed issues not linked to a merged PR", {
  skip: process.platform === "win32",
}, (t) => {
  const fixture = makeFixture(t, { subject: "feat: improve the customer list (#42)" });
  const result = runCollector(fixture, [
    {
      number: 10,
      title: "Customer-facing capability",
      labels: [{ name: "type: feature" }],
      closedAt: "2020-02-10T00:00:00Z",
    },
    {
      number: 20,
      title: "Manually delivered feature",
      labels: [{ name: "type: feature" }],
      closedAt: "2020-02-10T00:00:00Z",
    },
  ]);

  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  const evidence = JSON.parse(result.stdout);
  assert.deepEqual(Object.keys(evidence), [
    "sinceTag",
    "range",
    "suggestedBump",
    "pullRequests",
    "grouped",
    "unlinked",
  ]);
  assert.equal(evidence.sinceTag, "v1.0.0");
  assert.equal(evidence.range, "v1.0.0..HEAD");
  assert.equal(evidence.suggestedBump, "minor");
  assert.deepEqual(evidence.pullRequests, [{ number: 42, title: "Deliver customer change" }]);
  assert.deepEqual(evidence.grouped.Added.map((issue) => issue.number), [10]);
  assert.deepEqual(evidence.unlinked.map((issue) => issue.number), [20]);
});

test("no PR-shaped commit subjects still return the complete evidence object", {
  skip: process.platform === "win32",
}, (t) => {
  const fixture = makeFixture(t, { subject: "chore: internal refactor" });
  const result = runCollector(fixture, [
    {
      number: 31,
      title: "Feature delivered by QA",
      labels: [{ name: "type: feature" }],
      closedAt: "2020-02-10T00:00:00Z",
    },
  ]);

  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  const evidence = JSON.parse(result.stdout);
  assert.deepEqual(Object.keys(evidence), [
    "sinceTag",
    "range",
    "suggestedBump",
    "pullRequests",
    "grouped",
    "unlinked",
  ]);
  assert.equal(evidence.suggestedBump, "none");
  assert.deepEqual(evidence.pullRequests, []);
  assert.deepEqual(evidence.grouped, {
    Added: [],
    Fixed: [],
    Uncategorised: [],
  });
  assert.deepEqual(evidence.unlinked.map((issue) => issue.number), [31]);
});

test("fails explicitly when closed unlinked issues cannot be queried", {
  skip: process.platform === "win32",
}, (t) => {
  const fixture = makeFixture(t, { subject: "chore: internal refactor", failGh: true });
  const result = runCollector(fixture);

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /could not list closed issues via `gh issue list`/);
  assert.match(result.stderr, /authentication required/);
});

test("fails explicitly when a commit reference cannot be resolved by GraphQL", {
  skip: process.platform === "win32",
}, (t) => {
  const fixture = makeFixture(t, {
    subject: "feat: improve the customer list (#42)",
    failGraphql: true,
  });
  const result = runCollector(fixture);

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /could not resolve commit reference #42 via GitHub GraphQL/);
  assert.match(result.stderr, /GraphQL service unavailable/);
});

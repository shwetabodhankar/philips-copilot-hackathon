import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

const scriptSource = readFileSync(new URL("./tag-release.mjs", import.meta.url), "utf8");

function git(cwd, args) {
  return execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
}

function makeFixture(t, { localTag, remoteTag, differentLocalTarget, reachableOtherTag } = {}) {
  const directory = mkdtempSync(join(tmpdir(), "tag-release-test-"));
  t.after(() => rmSync(directory, { recursive: true, force: true }));

  const repository = join(directory, "repository");
  const remote = join(directory, "remote.git");
  mkdirSync(repository);
  git(directory, ["init", "--quiet", "--bare", "--initial-branch=main", remote]);
  git(directory, ["init", "--quiet", "--initial-branch=main", repository]);
  git(repository, ["config", "user.name", "Release Test"]);
  git(repository, ["config", "user.email", "release-test@example.com"]);
  writeFileSync(join(repository, "VERSION"), "1.2.3\n");
  writeFileSync(
    join(repository, "CHANGELOG.md"),
    "# Changelog\n\n## [1.2.3] - 2026-10-08\n\n### Added\n\n- A release note.\n",
  );
  git(repository, ["add", "VERSION", "CHANGELOG.md"]);
  git(repository, ["commit", "--quiet", "-m", "Prepare release"]);
  const releaseCommit = git(repository, ["rev-parse", "HEAD"]);
  git(repository, ["remote", "add", "origin", remote]);
  git(repository, ["push", "--quiet", "-u", "origin", "main"]);

  if (reachableOtherTag) {
    git(repository, ["tag", reachableOtherTag, releaseCommit]);
    git(repository, ["push", "--quiet", "origin", reachableOtherTag]);
    git(repository, ["tag", "-d", reachableOtherTag]);
  }

  if (differentLocalTarget) {
    writeFileSync(join(repository, "extra.txt"), "different commit\n");
    git(repository, ["add", "extra.txt"]);
    git(repository, ["commit", "--quiet", "-m", "Different commit"]);
  }

  if (localTag) {
    const target = differentLocalTarget ? "HEAD" : releaseCommit;
    const tagArgs = localTag === "annotated" ? ["tag", "-a", "v1.2.3", target, "-m", "Existing tag"] : ["tag", "v1.2.3", target];
    git(repository, tagArgs);
  }

  if (remoteTag) {
    git(repository, ["tag", "v1.2.3", releaseCommit]);
    git(repository, ["push", "--quiet", "origin", "v1.2.3"]);
  }

  mkdirSync(join(repository, "scripts"));
  writeFileSync(join(repository, "scripts", "tag-release.mjs"), scriptSource);
  return { directory, repository, releaseCommit };
}

function runCheck(repository) {
  return spawnSync(
    process.execPath,
    ["scripts/tag-release.mjs", "--check"],
    { cwd: repository, encoding: "utf8" },
  );
}

test("check mode verifies the fetched main commit and tags nothing", (t) => {
  const { repository } = makeFixture(t);
  const result = runCheck(repository);

  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  assert.match(result.stdout, /Checks passed\. v1\.2\.3 is ready to be released\./);
  assert.match(result.stdout, /Nothing was tagged: --check never tags\./);
  assert.match(result.stdout, /A release note\./);
  assert.equal(git(repository, ["tag", "--list"]), "");
});

for (const tagType of ["lightweight", "annotated"]) {
  test(`refuses an existing ${tagType} local tag at the release commit`, (t) => {
    const { repository } = makeFixture(t, { localTag: tagType });
    const result = runCheck(repository);

    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /v1\.2\.3 already exists locally and points at the release commit/);
    assert.match(result.stderr, /git tag -d v1\.2\.3/);
  });
}

test("refuses an annotated local tag at a different commit and reports both SHAs", (t) => {
  const { repository, releaseCommit } = makeFixture(t, {
    localTag: "annotated",
    differentLocalTarget: true,
  });
  const tagCommit = git(repository, ["rev-parse", "refs/tags/v1.2.3^{commit}"]);
  const result = runCheck(repository);

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /v1\.2\.3 already exists locally and points at a different commit/);
  assert.ok(result.stderr.includes(tagCommit.slice(0, 7)));
  assert.ok(result.stderr.includes(releaseCommit.slice(0, 7)));
});

test("refuses a tag already present on the remote", (t) => {
  const { repository } = makeFixture(t, { remoteTag: true });
  const result = runCheck(repository);

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /v1\.2\.3 already exists on origin/);
  assert.match(result.stderr, /git push origin :refs\/tags\/v1\.2\.3/);
});

test("fetching main with --no-tags does not import other reachable remote tags", (t) => {
  const { repository } = makeFixture(t, { reachableOtherTag: "v1.0.0" });
  const result = runCheck(repository);

  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  assert.equal(git(repository, ["tag", "--list"]), "");
});

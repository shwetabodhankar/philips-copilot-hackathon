#!/usr/bin/env node
// Bumps the repository version and stamps the changelog for a release.
//
// Why this exists: cutting a release means doing two edits that must stay
// exactly in step — writing the new version into the root VERSION file, and
// converting the changelog's "[Unreleased]" section into a dated, versioned
// section with a fresh empty "[Unreleased]" above it. Doing that by hand (or
// by asking an agent to hand-edit the files) invites subtle, silent errors:
// a version that disagrees with its tag, a changelog section stamped with the
// wrong date, or an "[Unreleased]" heading accidentally deleted so the next
// release has nowhere to accumulate.
//
// .github/workflows/release.yml refuses to publish a tag whose name disagrees
// with VERSION, so a mistake here becomes a failed release rather than a
// mislabelled one. This script exists to stop that mistake happening at all.
//
// Usage:
//   node scripts/bump-version.mjs <major|minor|patch> [--dry-run] [--allow-empty]
//   node scripts/bump-version.mjs --help
//
// Options:
//   --dry-run      Print what would change; write nothing.
//   --allow-empty  Permit a release whose [Unreleased] section has no entries.

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { execFileSync } from "node:child_process";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const versionPath = join(repoRoot, "VERSION");
const changelogPath = join(repoRoot, "CHANGELOG.md");

const UNRELEASED_HEADING = "## [Unreleased]";

function fail(message) {
  console.error(`bump-version: ${message}`);
  process.exit(1);
}

function printHelp() {
  console.log(
    [
      "Bumps VERSION and stamps CHANGELOG.md for a release.",
      "",
      "Usage:",
      "  node scripts/bump-version.mjs <major|minor|patch> [--dry-run] [--allow-empty]",
      "",
      "Options:",
      "  --dry-run      Print what would change; write nothing.",
      "  --allow-empty  Permit a release whose [Unreleased] section has no entries.",
      "  --help         Show this message.",
      "",
      "The new version is written to VERSION, and the changelog's",
      "[Unreleased] section becomes '## [x.y.z] - YYYY-MM-DD' with a fresh",
      "empty [Unreleased] above it. Nothing is committed, tagged or pushed —",
      "that stays a deliberate human step.",
    ].join("\n"),
  );
}

// --- argument parsing -------------------------------------------------------

const args = process.argv.slice(2);

if (args.includes("--help") || args.includes("-h")) {
  printHelp();
  process.exit(0);
}

const dryRun = args.includes("--dry-run");
const allowEmpty = args.includes("--allow-empty");
const positional = args.filter((a) => !a.startsWith("-"));

if (positional.length !== 1) {
  fail("expected exactly one of: major, minor, patch (see --help)");
}

const level = positional[0];
if (!["major", "minor", "patch"].includes(level)) {
  fail(`unknown bump level "${level}" — expected major, minor or patch`);
}

// --- read and validate current version --------------------------------------

let currentVersion;
try {
  currentVersion = readFileSync(versionPath, "utf8").trim();
} catch {
  fail(`could not read ${versionPath} — does the VERSION file exist?`);
}

const semverMatch = /^(\d+)\.(\d+)\.(\d+)$/.exec(currentVersion);
if (!semverMatch) {
  fail(
    `VERSION contains "${currentVersion}", which is not a bare x.y.z semantic version`,
  );
}

const [major, minor, patch] = semverMatch.slice(1).map(Number);

const nextVersion =
  level === "major"
    ? `${major + 1}.0.0`
    : level === "minor"
      ? `${major}.${minor + 1}.0`
      : `${major}.${minor}.${patch + 1}`;

// --- read and validate the changelog ----------------------------------------

let changelog;
try {
  changelog = readFileSync(changelogPath, "utf8");
} catch {
  fail(`could not read ${changelogPath} — does CHANGELOG.md exist?`);
}

const unreleasedIndex = changelog.indexOf(`${UNRELEASED_HEADING}\n`);
if (unreleasedIndex === -1) {
  fail(
    `CHANGELOG.md has no "${UNRELEASED_HEADING}" heading — cannot work out what is being released`,
  );
}

// The unreleased body runs from just after its heading to the next "## "
// heading, or to the link-reference block / end of file if there is no
// previous release yet.
const afterHeading = unreleasedIndex + `${UNRELEASED_HEADING}\n`.length;
const nextHeadingOffset = changelog.slice(afterHeading).search(/^## /m);
const linkBlockOffset = changelog.slice(afterHeading).search(/^\[Unreleased\]: /m);

const candidates = [nextHeadingOffset, linkBlockOffset].filter((o) => o !== -1);
const bodyEnd =
  candidates.length > 0 ? afterHeading + Math.min(...candidates) : changelog.length;

const unreleasedBody = changelog.slice(afterHeading, bodyEnd).trim();

if (unreleasedBody.length === 0 && !allowEmpty) {
  fail(
    "the [Unreleased] section is empty — there is nothing to release. " +
      "Add entries first, or pass --allow-empty if this is deliberate.",
  );
}

// --- work out the repository URL for comparison links -----------------------

// Fail-soft: comparison links are a nicety. If the remote cannot be resolved
// (no remote, unusual URL form), the release still proceeds without them
// rather than blocking on cosmetics.
function resolveRepoUrl() {
  try {
    const remote = execFileSync("git", ["remote", "get-url", "origin"], {
      cwd: repoRoot,
      encoding: "utf8",
    }).trim();
    const match = /github\.com[:/](.+?)(?:\.git)?$/.exec(remote);
    return match ? `https://github.com/${match[1]}` : null;
  } catch {
    return null;
  }
}

function previousReleasedVersion() {
  const match = /^## \[(\d+\.\d+\.\d+)\]/m.exec(changelog.slice(bodyEnd));
  return match ? match[1] : null;
}

const repoUrl = resolveRepoUrl();
const previousVersion = previousReleasedVersion();

// --- build the new changelog ------------------------------------------------

const today = new Date().toISOString().slice(0, 10);

const stampedSection = [
  UNRELEASED_HEADING,
  "",
  `## [${nextVersion}] - ${today}`,
  "",
  unreleasedBody,
  "",
  "",
].join("\n");

let updatedChangelog =
  changelog.slice(0, unreleasedIndex) + stampedSection + changelog.slice(bodyEnd);

if (repoUrl) {
  const unreleasedLink = `[Unreleased]: ${repoUrl}/compare/v${nextVersion}...HEAD`;
  const releaseLink = previousVersion
    ? `[${nextVersion}]: ${repoUrl}/compare/v${previousVersion}...v${nextVersion}`
    : `[${nextVersion}]: ${repoUrl}/releases/tag/v${nextVersion}`;

  if (/^\[Unreleased\]: .*$/m.test(updatedChangelog)) {
    updatedChangelog = updatedChangelog.replace(
      /^\[Unreleased\]: .*$/m,
      `${unreleasedLink}\n${releaseLink}`,
    );
  } else {
    updatedChangelog = `${updatedChangelog.trimEnd()}\n\n${unreleasedLink}\n${releaseLink}\n`;
  }
}

// Collapse any run of three or more newlines introduced by the splice.
updatedChangelog = `${updatedChangelog.replace(/\n{3,}/g, "\n\n").trimEnd()}\n`;

// --- write or report --------------------------------------------------------

if (dryRun) {
  console.log(`Would bump ${currentVersion} -> ${nextVersion} (${level})`);
  console.log(`Would stamp CHANGELOG.md section "[${nextVersion}] - ${today}"`);
  console.log("\n--- changelog entries being released ---");
  console.log(unreleasedBody || "(none)");
  process.exit(0);
}

writeFileSync(versionPath, `${nextVersion}\n`, "utf8");
writeFileSync(changelogPath, updatedChangelog, "utf8");

console.log(`Bumped ${currentVersion} -> ${nextVersion} (${level})`);
console.log(`Stamped CHANGELOG.md section "[${nextVersion}] - ${today}"`);
console.log("");
console.log("Nothing has been committed, tagged or pushed. Next steps:");
console.log("  1. Review the diff.");
console.log("  2. Open a pull request into main and get it merged.");
console.log(`  3. Tag the merge commit v${nextVersion} and push the tag.`);

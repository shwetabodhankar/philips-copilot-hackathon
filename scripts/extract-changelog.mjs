#!/usr/bin/env node
// Extracts one version's section from CHANGELOG.md, for use as GitHub Release
// notes.
//
// Why this exists: .github/workflows/release.yml needs the body of the release
// it is publishing. Reaching for `sed`/`awk` inline in the workflow YAML makes
// the extraction logic invisible, untestable and easy to break the first time
// the changelog's shape changes slightly. Pulling it into a script keeps the
// workflow readable and gives the failure a clear message instead of silently
// publishing an empty release body.
//
// Usage:
//   node scripts/extract-changelog.mjs <version>
//   node scripts/extract-changelog.mjs --help
//
// Prints the section body to stdout. Exits non-zero if the version has no
// section, or if that section is empty.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const changelogPath = join(repoRoot, "CHANGELOG.md");

const args = process.argv.slice(2);

if (args.includes("--help") || args.includes("-h")) {
  console.log(
    [
      "Extracts one version's section from CHANGELOG.md and prints it to stdout.",
      "",
      "Usage:",
      "  node scripts/extract-changelog.mjs <version>",
      "",
      "Example:",
      "  node scripts/extract-changelog.mjs 1.0.0",
      "",
      "The version is given bare (1.0.0), not tag-prefixed (v1.0.0).",
    ].join("\n"),
  );
  process.exit(0);
}

const positional = args.filter((a) => !a.startsWith("-"));

if (positional.length !== 1) {
  console.error("extract-changelog: expected exactly one version argument (see --help)");
  process.exit(1);
}

// Accept a leading "v" for convenience, but normalise it away.
const version = positional[0].replace(/^v/, "");

if (!/^\d+\.\d+\.\d+$/.test(version)) {
  console.error(`extract-changelog: "${version}" is not a bare x.y.z semantic version`);
  process.exit(1);
}

let changelog;
try {
  changelog = readFileSync(changelogPath, "utf8");
} catch {
  console.error(`extract-changelog: could not read ${changelogPath}`);
  process.exit(1);
}

// Match "## [1.0.0] - 2026-08-20" (the date is optional so a hand-edited
// changelog still works).
const headingPattern = new RegExp(
  `^## \\[${version.replace(/\./g, "\\.")}\\](?: - \\S+)?\\s*$`,
  "m",
);
const headingMatch = headingPattern.exec(changelog);

if (!headingMatch) {
  console.error(
    `extract-changelog: CHANGELOG.md has no section for version ${version}. ` +
      "Was the changelog stamped by scripts/bump-version.mjs before tagging?",
  );
  process.exit(1);
}

const bodyStart = headingMatch.index + headingMatch[0].length;
const rest = changelog.slice(bodyStart);

// The section ends at the next "## " heading, or at the link-reference block,
// or at end of file.
const nextHeadingOffset = rest.search(/^## /m);
const linkBlockOffset = rest.search(/^\[[^\]]+\]: https?:/m);
const candidates = [nextHeadingOffset, linkBlockOffset].filter((o) => o !== -1);
const bodyEnd = candidates.length > 0 ? Math.min(...candidates) : rest.length;

const body = rest.slice(0, bodyEnd).trim();

if (body.length === 0) {
  console.error(
    `extract-changelog: the section for version ${version} is empty — ` +
      "refusing to publish a release with no notes",
  );
  process.exit(1);
}

console.log(body);

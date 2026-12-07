#!/usr/bin/env node
// Ensures the label hard-coded by the uncategorised-issue workflow exists.
// Usage: node scripts/check-label-definitions.mjs

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const labelsPath = join(repoRoot, ".github", "labels.yml");
const UNCATEGORISED_LABEL = "type: UNCATEGORISED";

function unquote(value) {
  const trimmed = value.trim();
  const quote = trimmed[0];
  if ((quote === '"' || quote === "'") && trimmed.endsWith(quote) && trimmed.length > 1) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

const names = readFileSync(labelsPath, "utf8")
  .split("\n")
  .map((line) => /^-\s+name:\s*(.+?)\s*$/.exec(line))
  .filter(Boolean)
  .map((match) => unquote(match[1]));

if (names.length === 0) {
  console.error(`No label definitions found in ${labelsPath}. Has the format changed?`);
  process.exit(1);
}

if (!names.includes(UNCATEGORISED_LABEL)) {
  console.error(
    `Label definitions check failed: '${UNCATEGORISED_LABEL}' is not defined in ` +
      `${labelsPath}, but .github/workflows/label-uncategorised.yml hard-codes it.`
  );
  process.exit(1);
}

console.log(`Label definitions check passed ('${UNCATEGORISED_LABEL}' defined).`);

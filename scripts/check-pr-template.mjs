#!/usr/bin/env node
// Checks that a pull request description follows the required structure,
// rather than being submitted blank or with placeholder text left untouched.
//
// This exists because GitHub pre-fills the PR description box with the
// template, but does nothing to stop someone deleting it, leaving it
// untouched, or leaving individual sections as placeholder text. That produces
// PRs with no plan, no evidence and no rationale, which the template exists to
// prevent in the first place. This turns that silent gap into a loud, required
// CI failure.
//
// Usage:
//   PR_BODY="$(gh pr view 3 --json body --jq .body)" node scripts/check-pr-template.mjs
//   (in CI, PR_BODY is supplied via the pull_request event payload)

const REQUIRED_HEADINGS = [
  "## Linked issue",
  "## Summary",
  "## Plan",
  "## Evidence",
  "## Files changed and rationale",
  "## Scope check",
  "## Risks and follow-ups",
];

const PLACEHOLDER_PLAN_ITEMS = ["- [ ] Step 1", "- [ ] Step 2", "- [ ] Step 3"];

/** Strips HTML comments so placeholder guidance text doesn't count as content. */
function stripComments(text) {
  return text.replace(/<!--[\s\S]*?-->/g, "");
}

/**
 * Returns the text between a heading and the next heading of equal-or-higher level.
 *
 * Lines inside fenced code blocks are never treated as headings. Command output
 * and shell comments legitimately start with "#", and without this a single
 * "# some comment" pasted into an Evidence code block would silently truncate
 * the section and fail every check after it.
 */
function sectionBody(body, heading) {
  const lines = body.split("\n");
  const level = heading.match(/^#+/)[0].length;
  const start = lines.findIndex((line) => line.trim() === heading);
  if (start === -1) {
    return null;
  }

  const headingPattern = new RegExp(`^#{1,${level}}\\s`);
  let end = lines.length;
  let inFence = false;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^\s*```/.test(lines[i])) {
      inFence = !inFence;
      continue;
    }
    if (!inFence && headingPattern.test(lines[i])) {
      end = i;
      break;
    }
  }

  return lines.slice(start + 1, end).join("\n");
}

/** Extracts the content of the first fenced code block in a text chunk, if any. */
function firstCodeBlock(text) {
  const match = /```[^\n]*\n([\s\S]*?)```/.exec(text);
  return match ? match[1] : null;
}

/**
 * Returns the meaningful content of the first fenced code block, or "" if there
 * is nothing meaningful in it. Comment lines (starting with "#") don't count as
 * content, so leaving the template's commented-out example commands untouched
 * fails exactly like an empty block does.
 */
function codeBlockContent(text) {
  const block = firstCodeBlock(text);
  if (block === null) {
    return "";
  }

  return block
    .split("\n")
    .filter((line) => !line.trim().startsWith("#"))
    .join("\n")
    .trim();
}

/** True if a section was answered with a literal "N/A". */
function isNotApplicable(text) {
  return /^n\/a$/i.test(text.trim());
}

function fail(failures) {
  console.error("Pull request template check failed.\n");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  console.error(
    "\nFill in the required PR sections properly: every section needs real content," +
      "\nnot placeholder text or an empty block. See .github/pull_request_template.md for guidance."
  );
  process.exit(1);
}

const rawBody = process.env.PR_BODY ?? "";
const body = rawBody.replace(/\r\n/g, "\n");

if (body.trim().length === 0) {
  fail(["The pull request description is empty. Use the pull request template and fill it in."]);
}

const failures = [];

for (const heading of REQUIRED_HEADINGS) {
  if (!body.includes(heading)) {
    failures.push(`Missing the '${heading}' section from the pull request template.`);
  }
}

if (failures.length > 0) {
  fail(failures);
}

const linkedIssue = stripComments(sectionBody(body, "## Linked issue") ?? "").trim();
// A closing keyword closes the issue when the PR merges; "Refs" links it and leaves it open.
const ISSUE_REFERENCE_PATTERN =
  /\b(close|closes|closed|fix|fixes|fixed|resolve|resolves|resolved|refs)\s+#\d+/i;
if (linkedIssue.length === 0) {
  failures.push(
    "The 'Linked issue' section is empty. Use a closing keyword (e.g. 'Closes #12'), 'Refs #12' or write 'N/A'."
  );
} else if (!isNotApplicable(linkedIssue) && !ISSUE_REFERENCE_PATTERN.test(linkedIssue)) {
  failures.push(
    "The 'Linked issue' section doesn't contain a recognised closing keyword (e.g. 'Closes #12'), 'Refs #12' or 'N/A'."
  );
}

const summary = stripComments(sectionBody(body, "## Summary")).trim();
if (summary.length === 0) {
  failures.push("The 'Summary' section is empty. Describe what changed and why.");
}

const plan = sectionBody(body, "## Plan");
const planWithoutDeviations = plan.split(/^### Deviations/m)[0];
if (PLACEHOLDER_PLAN_ITEMS.every((item) => planWithoutDeviations.includes(item))) {
  failures.push(
    "The 'Plan' checklist still has the placeholder 'Step 1' / 'Step 2' / 'Step 3' items. Replace them with the real plan."
  );
}

const evidence = sectionBody(body, "## Evidence");
const commandsRun = codeBlockContent(stripComments(sectionBody(evidence, "### Commands run") ?? ""));
if (!commandsRun) {
  failures.push(
    "The 'Commands run' code block is empty. Paste the commands actually run inside the ```" +
      " code block, or put 'N/A' inside it if this change genuinely runs nothing (e.g. docs-only)." +
      " Text written outside the code block, and commented-out example commands, don't count."
  );
}

const output = codeBlockContent(stripComments(sectionBody(evidence, "### Output") ?? ""));
if (!output) {
  failures.push(
    "The 'Output' code block is empty. Paste the real command output inside the ```" +
      " code block - not a description of it - or put 'N/A' inside it if no commands were run."
  );
} else if (isNotApplicable(output) && !isNotApplicable(commandsRun)) {
  failures.push(
    "The 'Output' code block says 'N/A' but 'Commands run' lists commands. Paste what those commands printed."
  );
}

const manualVerification = stripComments(sectionBody(evidence, "### Manual verification") ?? "").trim();
if (manualVerification.length === 0) {
  failures.push(
    "The 'Manual verification' section is empty. Describe how the change was exercised, or write 'N/A'."
  );
}

const filesChanged = stripComments(sectionBody(body, "## Files changed and rationale") ?? "");
const dataRows = filesChanged
  .split("\n")
  .map((line) => line.trim())
  .filter((line) => line.startsWith("|") && !/^\|\s*-+\s*\|/.test(line) && !/^\|\s*file\s*\/\s*area/i.test(line));
const hasFilledRow = dataRows.some((row) =>
  row
    .split("|")
    .slice(1, -1)
    .some((cell) => cell.trim().length > 0)
);
if (dataRows.length === 0 || !hasFilledRow) {
  failures.push("The 'Files changed and rationale' table has no filled-in rows.");
}

const scopeCheck = sectionBody(body, "## Scope check") ?? "";
const scopeItems = scopeCheck
  .split("\n")
  .map((line) => line.trim())
  .filter((line) => /^-\s*\[[ xX]\]/.test(line));
if (scopeItems.length === 0) {
  failures.push("The 'Scope check' checklist has no items.");
} else if (scopeItems.some((line) => /^-\s*\[\s\]/.test(line))) {
  failures.push("The 'Scope check' checklist has unchecked items. Confirm each one or explain the exception.");
}

if (failures.length > 0) {
  fail(failures);
}

console.log("Pull request template check passed.");

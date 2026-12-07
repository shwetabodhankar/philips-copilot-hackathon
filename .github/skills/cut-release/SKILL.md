---
name: cut-release
description: >-
  Use this skill when a user wants to prepare or cut a release, asks what would go into the next release, asks to bump the repository version, or asks to write release notes. It plans a human-approved version and changelog proposal, then opens a release-preparation pull request. Pushing an ordinary feature branch belongs to the platform pull request workflow; adding a changelog entry to an in-flight pull request or editing release scripts/workflows is ordinary development, not a release. Do not use it to inspect release history or publication status, diagnose a failed release workflow, sync main, or change the deliberately unsynchronised frontend or backend project version fields.
license: MIT
---

# Cut Release

Prepare release content from delivered work, obtain approval for the complete plan, and open a release-preparation pull request. Stop before merging, tagging, pushing a tag, or publishing.

The release has three owners: this skill is the judgement layer, `scripts/bump-version.mjs` is the deterministic version/changelog writer, and `.github/workflows/release.yml` is the tag-triggered publication gate. The workflow is the gate, not this skill. If this skill is skipped or gets something wrong, the workflow still refuses an invalid release. Never duplicate or work around its checks.

## Boundaries and ownership

- Never choose the version alone. Present a recommendation with evidence and get explicit human approval of the whole proposal.
- Never declare a change breaking or wave a plausible breaking change through as a minor bump. Ask the human with product context.
- Require separate human confirmation before crossing an `x.0.0` boundary.
- Judge merged pull requests and their delivered issues, not a query of closed issues. Resolve every unlinked or uncategorised issue individually and record its placement or exclusion reason.
- If no user-facing change shipped, refuse the release. Do not create an empty or padded patch release.
- Never modify a `status:` or `type:` label and never close an issue.
- Hand-write only the `[Unreleased]` section in `CHANGELOG.md`. Let `scripts/bump-version.mjs` make every write to `VERSION` and every dated changelog section.
- Do not touch `frontend/package.json` or backend `.csproj` version fields; the changelog header says they are deliberately not kept in step with root `VERSION`.
- Never merge the release PR, tag or push a tag, or publish a release, even when asked. The only permitted invocation of `scripts/tag-release.mjs` by an agent is `--check`, and it is not useful during normal preparation because it reads merged `main`.
- Never claim a command or GitHub mutation succeeded unless its output or a read-back confirms it.

## Repository scripts and assets

All script paths below are from the repository root. Run only the scripts assigned to the current step.

| Path | Owner and use |
| --- | --- |
| `scripts/collect-release-issues.mjs` | The skill runs this read-only collector before proposing a release. Its `--json` output is the evidence contract. It requires authenticated `gh`; stop on an error. |
| `scripts/bump-version.mjs` | The skill runs this only after approval and after writing the approved `[Unreleased]` section. It alone updates root `VERSION` and stamps the dated changelog section. |
| `scripts/check-pr-template.mjs` | The skill runs this against the drafted PR body before creating the PR. |
| `scripts/tag-release.mjs` | A human runs this after the release PR is merged. The agent may run only `node scripts/tag-release.mjs --check` for a post-merge readiness check; never run it in tagging mode. |
| `scripts/extract-changelog.mjs` | `.github/workflows/release.yml` runs this after a tag passes its earlier gates to obtain the notes. The skill does not duplicate or invoke the workflow's extraction. |
| `.github/workflows/release.yml` | GitHub runs this on a `v*` tag push. It checks the tag shape, ancestry from `main`, agreement with `VERSION`, build and tests, then extracts notes and publishes. |
| `.github/workflows/pr-template-gate.yml` | GitHub checks that the PR body uses the required template. The skill runs the local checker before creating the PR; it does not reproduce the check in prose. |
| `.github/pull_request_template.md` | Source of the release PR body headings and evidence requirements. |

Load `.github/skills/cut-release/assets/semver-rubric.md` at the bump-classification step. Load `.github/skills/cut-release/assets/changelog-sanitiser.md` when drafting or normalising the proposed `[Unreleased]` section. Do not load either asset earlier.

## Procedure

### 1. Gather evidence and request approval

First decide whether the user asked only for an opinion or asked to prepare a release. Do not mutate files, rename the branch, run `scripts/bump-version.mjs` (including dry-run), or create a PR before approval.

For either mode:

1. Read the root `VERSION` and the top of `CHANGELOG.md`, including its `[Unreleased]` section and the note about frontend/backend version fields.
2. Run `node scripts/collect-release-issues.mjs --json` from the repository root. Read the complete output. Use `sinceTag`, `range`, `suggestedBump`, `pullRequests`, `grouped`, and `unlinked`; do not substitute a raw closed-issue query. A successful result always has these fields, including when there are no PR-shaped subjects. If collection fails, including inability to query unlinked issues, stop and report the diagnostic.
3. Load the Semver Rubric asset now. Classify each delivered user-facing change and identify any plausible breaking changes. Ask the human separately about each unresolved breaking candidate, and ask separately whether an `x.0.0` boundary is the intended product position. Do not guess or silently classify an unresolved candidate as non-breaking.
4. Resolve every `unlinked` issue and every issue in `grouped.Uncategorised` individually. Ask whether it shipped if the evidence does not settle that. Record a placement or a clear exclusion reason for each. Never include closed issues as delivered merely because they are closed. If the current `[Unreleased]` text includes an item that is not in the delivered evidence, resolve it with the same care.
5. Load the Changelog Sanitiser asset when preparing notes. Draft one complete proposed `[Unreleased]` section from shipped user-facing work; retain evidence decisions for all exclusions outside the changelog.

For an opinion-only request, report the evidence range, candidate bump, rationale, uncertainties, and item dispositions. Make clear that breaking status and the final version are human decisions. Stop without proposing file writes or opening a PR.

For a preparation request, if all changes are internal churn, say that no release is appropriate and stop. Otherwise show one complete proposal using the template below. It must include:

- Current version, tag range and candidate next version.
- Bump rationale grounded in delivered work, including the collection script's suggestion and any disagreement with it.
- The exact complete changelog entry and placement, with issue citations.
- Every flagged issue and its placement/exclusion reason.
- Explicit resolution of breaking candidates and separate `x.0.0` positioning confirmation, if applicable.
- Every planned file change and action: write only `[Unreleased]`, run `scripts/bump-version.mjs <major|minor|patch>` to write `VERSION` and stamp the dated section, rename the release-preparation branch, validate the PR template, and open/read back the PR against `main`.
- The human-only boundary: no merge, tag, tag push, or publication by the agent.

Ask the human to approve or reject the whole proposal. Silence, a partial answer, or approval of only the bump level is not approval. If any material detail changes, present the revised complete proposal and obtain approval again.

```text
RELEASE PROPOSAL
Current version:
Evidence range:
Merged pull requests:
Delivered issues:

Recommended next version:
Bump rationale:
Breaking candidates and human decisions:
x.0.0 positioning decision:

Proposed CHANGELOG.md [Unreleased] section:
<exact heading/categories/bullets>

Flagged-item decisions:
- #<issue>: <placement or exclusion reason>

Approved actions:
1. Rename branch to release-v<major>-<minor>-<patch>.
2. Replace only the [Unreleased] body with the approved text.
3. Run scripts/bump-version.mjs <level>; verify VERSION and dated section.
4. Validate the PR body and open/read back a PR into main.
5. Stop before merge, tag, tag push, or publication.

Approve this complete proposal? (Yes / No / request a revision)
```

### 2. Apply the approved plan and open the PR

After explicit approval:

1. Save the approved proposal, collector JSON, human decisions, and item dispositions in a scratch file in the session's external artifact storage, not in the repository. Use that file as the source of truth; reload it before each consequential action.
2. Re-read `VERSION`. If it changed from the approved proposal, stop, recollect evidence, and request approval of a revised proposal.
3. Rename the current branch to `release-v<major>-<minor>-<patch>` using the workspace `rename_branch` tool. Stop if the rename does not succeed.
4. Edit only the existing `[Unreleased]` section of `CHANGELOG.md`, using the exact approved text. Do not edit `VERSION`, dated sections, comparison links, package metadata, issues, or labels by hand.
5. Run `node scripts/bump-version.mjs <approved-level>` from the repository root. Compare its reported version to the approved version and inspect the diff. If the version differs, stop before a PR and request approval of a revised plan. Confirm the only changed files are root `VERSION` and `CHANGELOG.md`, and the dated changelog section matches the approved notes.
6. Run `git diff --check`. Do not run or recreate the release workflow's test, ancestry, or tag checks.
7. Draft the PR body from `.github/pull_request_template.md`, filling every section with the actual approved plan and observed command output. If no tracked issue exists, the entire Linked issue section must be exactly `N/A`. Save the body outside the repository, then run `PR_BODY="$(cat "$PR_BODY_FILE")" node scripts/check-pr-template.mjs`; continue only on exit code 0.
8. Open the PR into `main` with the platform pull request workflow, not a hand-rolled push or API call. Read it back with `gh pr view <number> --json title,body,baseRefName,headRefName,url` and verify its base, title, body, and file diff match the approval. Report only what the read-back confirms.

Do not run `scripts/tag-release.mjs` in normal preparation: before the PR is merged its `main`-based readiness result cannot validate the proposed release. If the user asks for a post-merge readiness check, the agent may run only `node scripts/tag-release.mjs --check`; it must still refuse the actual tag command.

## PR handoff template

```text
RELEASE PREPARATION PR
PR:
Base:
Approved version:
Files changed:
Verified PR title/body/base/diff:
Observed checks:

HUMAN RELEASE HANDOFF
Merging this PR changes VERSION and CHANGELOG.md; merging publishes nothing. After it is merged, run these from the repository root, in order. The second command pushes the tag and triggers the release workflow; run it only if the readiness check passes and confirm the version when prompted. I will not run it.

node scripts/tag-release.mjs --check

Only if the checks pass:

node scripts/tag-release.mjs

The tag push does not prove publication succeeded. Confirm the workflow is green and the release exists with `gh run watch --exit-status <run-id>` and `gh release view v<version>`. Until the release is readable, the version is tagged but not released.
```

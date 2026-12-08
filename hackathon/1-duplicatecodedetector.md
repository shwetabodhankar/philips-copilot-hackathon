# Run a duplicate-code detector

## The challenge

Install the sample Duplicate Code Detector Agentic Workflow, widen its scope
to the application source, merge it into `main`, run it and review the
findings issue it opens.

## Starting point

The sample is the
[Duplicate Code Detector](https://github.com/githubnext/agentics/blob/main/workflows/duplicate-code-detector.md)
from `githubnext/agentics`. You need the GitHub Agentic Workflows CLI
(`gh aw`), which you installed in
[Set up your hackathon repository](0-setupyourrepository.md). The
[CLI reference](https://github.github.com/gh-aw/setup/cli/) covers adding,
compiling and running workflows.

## What you need to achieve

### Install the sample

Add the workflow to your repository with `gh aw add`. This adds a Markdown
source file and a compiled `.lock.yml` file.

The sample expects a personal access token, which this hackathon does not
use. Make two edits to the Markdown source so that Copilot use is billed to
the organisation instead:

- add `copilot-requests: write` to `permissions`, keeping the read
  permissions already there;
- remove `assignees: copilot` from `safe-outputs.create-issue`, because
  assigning issues to Copilot needs a personal access token.

```yaml
permissions:
  contents: read
  issues: read
  pull-requests: read
  copilot-requests: write
```

See [the `copilot-requests: write` permission](https://github.github.com/gh-aw/reference/auth/#copilot-requests-write-permission)
for details.

The sample only looks at the latest commit's diff. Edit the workflow's scope
in `.github/workflows/duplicate-code-detector.md` so that it scans
`backend/src` and `frontend/src` in full instead. Then recompile with
`gh aw compile`.

### Merge it into `main`

Open a pull request with both files and merge it once the required checks
pass.

### Run it and review the findings

Trigger a run from `main` and follow it in GitHub Actions. When it finishes,
open the findings issue and check each reported pattern against the code.

## Constraints

- Make no other changes to the workflow.
- Never hand-edit the `.lock.yml` file.
- Do not refactor the duplicated code in this exercise.

## How you know you are done

- The workflow source and lock file are on `main`.
- GitHub Actions shows a successful run of the workflow.
- The run opened at least one findings issue.

---

## Supplement: talking pitch and step-by-step prompts

### Talking pitch

- "We are adapting an existing workflow, not trusting its defaults blindly."
- "The detector must examine all application source, not just the latest diff,
  and use the approved authentication and safe outputs."
- "A successful run is only the start: we check each finding against real code
  before deciding it is useful."

### Steps

Use the prompts in your preferred Copilot interface. Optional commands below
use PowerShell from the repository root. Start changes on a separate branch
from current `main`; preserve unrelated work and inspect any existing install.

- **1. Inspect and plan.** Send:

  ```text
  Use agentic-workflows to inspect hackathon/1-duplicatecodedetector.md,
  repository instructions and the current githubnext/agentics sample.
  If duplicate-code-detector is already installed, inspect it without
  overwriting it. Identify which requested adaptations are already present.
  Explain triggers, scope, permissions, network access, safe outputs and billing.
  Confirm eligible organization-billed Copilot access; report blockers, no PAT.
  Propose only this brief's changes. Do not edit files or trigger a run.
  ```

- **2. Add and adapt after reviewing the plan.** From a clean worktree, create
  a branch; if the branch already exists, inspect it rather than resetting it:

  ```powershell
  git fetch origin
  git switch -c chore/duplicate-code-detector origin/main
  ```

  Only if the workflow is absent, install it with:

  ```powershell
  gh aw add githubnext/agentics/duplicate-code-detector
  ```

  Then send:

  ```text
  Apply only the approved adaptations to duplicate-code-detector's Markdown.
  Add copilot-requests: write while preserving its repository read permissions.
  Remove assignees: copilot from safe-outputs.create-issue; do not assign Copilot.
  Scan backend/src and frontend/src in full rather than only the latest diff.
  Preserve the sample's other behavior and exclusions. Do not refactor code,
  add scanners, hand-edit the compiled lock, trigger a run or open a PR yet.
  ```

- **3. Compile and inspect the generated result.** Run:

  ```powershell
  gh aw compile duplicate-code-detector --strict
  gh aw list --json
  git status --short
  git --no-pager diff --stat
  ```

  Confirm source/lock freshness and actual compile results. Inspect generated
  permissions: issue-write access belongs to safe-output processing, not the
  agent. Report compatibility errors instead of making unrelated adaptations.

- **4. Authorize the PR after review.** Send:

  ```text
  Show the reviewed source changes, generated lock and actual compile output.
  After my approval, commit and push only this workflow and necessary
  compiler-managed metadata. Open a PR using the full repository template.
  Link a genuine related issue or put exactly N/A in Linked issue.
  Put actual commands/output in the evidence blocks and validate the drafted
  body with scripts/check-pr-template.mjs before submission.
  Read back the PR's body and file list. Do not merge or trigger a workflow.
  ```

- **5. Human merges; then authorize one run.** After checking the approved
  source and lock are on `main`, explicitly authorize the run:

  ```text
  Verify the reviewed workflow is on main and its billing prerequisites hold.
  Run duplicate-code-detector once from main. Report the exact run URL,
  job results and every findings issue created by that run.
  If it fails, explain the failure before proposing another run.
  Do not refactor code or create findings issues manually.
  ```

  Alternatively, after that same approval, dispatch from PowerShell:

  ```powershell
  gh aw run duplicate-code-detector --ref main
  gh run list --workflow duplicate-code-detector.lock.yml --branch main --limit 5
  ```

  Inspect the matching run, not an unrelated scheduled execution:

  ```powershell
  $runId = Read-Host 'Enter the matching run ID from the list'
  gh run view $runId --log
  ```

- **6. Check the findings, not just the run status.** Send:

  ```text
  Inspect every findings issue created by this run against the cited source.
  Verify file locations, application-source scope, duplicated behavior and the
  sample's reporting threshold. Separate useful findings from false positives.
  If no issue was created, distinguish a genuinely clean result from a failed
  scan or publication failure; do not fabricate an issue to claim completion.
  Summarize the evidence and leave refactoring for separate approved work.
  ```

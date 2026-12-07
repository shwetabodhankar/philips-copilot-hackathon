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

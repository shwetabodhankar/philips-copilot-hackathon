# Add another Agentic Workflow

## The challenge

Choose another Agentic Workflow that would be useful in this repository, adapt
it, run it and decide whether to keep it. Your deliverables are the workflow
source and compiled lock file on `main`, a successful run and the output it
produced, followed by your decision to keep the workflow or remove it.

## Starting point

The [`githubnext/agentics`](https://github.com/githubnext/agentics) collection
has sample workflows you can add with the GitHub Agentic Workflows CLI
(`gh aw`). The Daily Test Improver (`daily-test-improver`) and the Daily
Malicious Code Scan (`daily-malicious-code-scan`) both suit this repository.
You can pick another, or write your own using the
[GitHub Agentic Workflows documentation](https://github.github.com/gh-aw/).

You need `gh aw` and your hackathon repository, with GitHub Actions enabled.
Workflows in this hackathon bill Copilot use to the organisation rather than
using a personal access token, so the workflow's permissions must include
`copilot-requests: write` alongside the read permissions it needs:

```yaml
permissions:
  contents: read
  copilot-requests: write
```

See [the `copilot-requests: write` permission](https://github.github.com/gh-aw/reference/auth/#copilot-requests-write-permission).
Settings that need a personal access token will not work here, so remove them.

## What you need to achieve

### Choose and understand a workflow

Pick a workflow that meets a real need in this repository and read it before
installing. Find out what triggers it, what permissions and network access it
has, what it may create (issues, comments or pull requests) and how often it
would run.

### Adapt, run and decide

Make at least one change so that it fits this repository, such as its scope,
schedule or outputs. Compile it, bring it into `main` through your normal pull
request process and run it. Check what it produced against the code, and
consider how much noise and cost it would create if it ran on schedule for a
month. Then keep it, change it further, or disable or remove it.

## Constraints

- Keep permissions to the minimum the workflow needs, and route GitHub writes
  through safe outputs.
- Prefer workflows that open issues or draft pull requests for review over
  ones that change `main` directly.
- Edit the Markdown source and recompile. Never hand-edit the `.lock.yml`.
- Do not enable Dependabot, CodeQL or other scanning services in its place.

## How you know you are done

- The workflow source and lock file, including your change and
  `copilot-requests: write`, reached `main`.
- GitHub Actions shows a successful run, and its output exists in the
  repository.
- The workflow is either still enabled on `main` or has been disabled or
  removed, according to your decision.

---

## Supplement: talking pitch and step-by-step prompts

### Talking pitch

- "A useful automation is not just one that runs. It produces evidence or a
  result that helps this repository."
- "We will adapt one workflow, inspect its access, run it once and judge its
  output rather than trusting its name."
- "Keeping it is a decision: weigh useful findings against noise, cost and
  maintenance."

### Steps

- **1. Compare candidates before installing.** Send:

  ```text
  Use agentic-workflows to assess daily-test-improver and
  daily-malicious-code-scan from githubnext/agentics for this repository.
  Read their current sources and relevant documentation.
  Compare purpose, triggers, permissions, network access, outputs and likely
  noise/cost. Recommend one useful adaptation. Stop for my choice; do not edit
  files, install anything or run remote workflows.
  ```

- **2. Adapt only the selected workflow.** After choosing, send:

  ```text
  Add only the workflow I selected using gh aw on a separate branch.
  Make the agreed repository-specific adaptation and explain the changed scope.
  Use copilot-requests: write with minimum read-only repository permissions,
  supported safe outputs and only necessary network access; no PAT.
  Keep recurring execution disabled unless I explicitly approve its schedule.
  Edit the Markdown source and compile the lock; never hand-edit generated YAML.
  Do not enable other scanners, trigger a run or open a PR yet.
  ```

- **3. Review the source and lock, then authorize a PR.** Send:

  ```text
  Show the workflow diff, adaptation, actual compile output and expected writes.
  Confirm the compiled lock matches the source and no secrets were introduced.
  After my approval, commit and push only the reviewed workflow changes and
  open a PR using the full repository template.
  Link a real issue or use exactly N/A; validate the body before submission.
  Read the PR back and stop before merging.
  ```

- **4. Human merges; then run once.** Send after merge:

  ```text
  Confirm the approved source and lock are on main, then run this workflow once.
  Report the run URL, actual job outcomes and every issue or PR it creates.
  Inspect the generated output against repository evidence.
  Separate verified findings, false positives and blocked checks.
  Do not merge generated PRs or trigger additional runs without approval.
  ```

- **5. Decide whether to keep it.** Send:

  ```text
  Summarize useful output, noise, observed run cost if available, and likely
  maintenance. Separate observed values from estimates for a month of runs.
  Recommend keep, change or remove and explain the tradeoff.
  Stop for my decision. Any disable/remove change needs separate approval and
  the normal PR process; do not delete or disable the workflow automatically.
  ```

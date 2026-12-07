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

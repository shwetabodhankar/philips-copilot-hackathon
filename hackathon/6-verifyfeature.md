# Verify and archive a completed feature

## The challenge

The backend and frontend for *View customer details* are now on `main`. Before
the feature is finished, someone needs to check that it really does what the
OpenSpec change `add-customer-details` says. Then the change is archived,
which adds its requirements to the living specs and closes the feature issue.

Use the supplied **QA Engineer** agent to verify the change and archive it.

Your deliverable is one merged pull request that:

- archives the change and adds its requirements to `openspec/specs/`;
- records a verdict for every `API-n` and `WEB-n` scenario;
- closes the feature issue.

## Before you start

Check that `main` has the change in `openspec/changes/add-customer-details/`,
with its backend and frontend tasks delivered and merged. If not, complete the
TDD backend and frontend tasks first.

You also need the OpenSpec CLI on your `PATH` and the Playwright MCP server
for browser checks. See the [README prerequisites](../README.md#2-prerequisites).

## What you are working with

The QA Engineer agent is in `.github/agents/qa-engineer.agent.md`. It uses two
skills:

- `openspec-verify-change` compares the change with the code and reports any
  gaps, graded CRITICAL, WARNING or SUGGESTION.
- `openspec-archive-change` moves the change into
  `openspec/changes/archive/` and merges its scenarios into the living specs.

Between the two, the agent checks every `API-n` scenario against the running
API and every `WEB-n` scenario in a real browser. It does not fix code.

## What you need to do

### 1. Ask the agent to verify and archive the change

Ask the QA Engineer to verify and archive `add-customer-details`.

### 2. Fix any real gaps

If the agent finds a real gap, it stops and reports it. Ask the Backend or
Frontend Engineer to fix it, merge that fix, then go back to step 1.

If there are no gaps, do not invent work.

### 3. Raise a pull request and merge it

Raise a pull request and merge it into `main`.

## Rules

- Do not change scenarios, requirements or acceptance criteria to match the
  code.
- Keep fixes and the archive in separate pull requests.

## How you know you are done

- The archive pull request is merged and the feature issue is closed.
- The living specs in `openspec/specs/` include the feature's scenarios.
- Every `API-n` and `WEB-n` scenario has a `pass` in the pull request.
- You can explain which verification findings were real gaps and which were
  not.

# Deliver the frontend for customer details

## The challenge

The backend for *View customer details* is now on `main`, but users still
cannot see it. Your job is to add the frontend: the customer list should link
to a page that shows each customer's details.

The approved OpenSpec change `add-customer-details` describes what the UI must
do. Each expected behaviour is a scenario with a `WEB-n` ID. Use the supplied
**Frontend Engineer** agent to build it, then review and merge its pull
request.

Your deliverable is one merged pull request that:

- delivers the change's frontend (`customer-web`) tasks;
- ticks those tasks in the change's `tasks.md`;
- proves every `WEB-n` scenario with a Vitest test and a browser check.

## Before you start

Check that `main` has:

- the change in `openspec/changes/add-customer-details/`, including
  `specs/customer-web/spec.md`;
- the change's backend (`customer-api`) tasks delivered and merged.

If either is missing, complete the TDD backend task first.

You also need the OpenSpec CLI on your `PATH` and the Playwright MCP server
for browser checks. See the [README prerequisites](../README.md#2-prerequisites).

## What you are working with

- **The frontend:** a Next.js app in `frontend/`, tested with Vitest and React
  Testing Library. Its conventions are in
  [`frontend-source.instructions.md`](../.github/instructions/frontend-source.instructions.md)
  and
  [`frontend-tests.instructions.md`](../.github/instructions/frontend-tests.instructions.md).
- **The Frontend Engineer agent:** `.github/agents/frontend-engineer.agent.md`.
  It delivers the frontend of a change as one pull request, using two skills:
  - `openspec-apply-change` works through the change's tasks and ticks each
    one in `tasks.md`. It pauses if a task is unclear.
  - `frontend-smoke-test` runs lint, the tests and a production build, then
    checks the existing app in a real browser.

## What you need to do

### 1. Read the scenarios

Open the change's `customer-web` spec, design and `tasks.md`. The `WEB-n`
scenarios are the only source of truth for how the UI should behave.

### 2. Ask the agent to deliver the frontend

Ask the Frontend Engineer to deliver the frontend for
`add-customer-details`.

For each `WEB-n` scenario, the agent writes a Vitest test whose name starts
with the ID, for example `it("WEB-1 shows existing customers", ...)`. It then
checks each scenario in a real browser.

If the agent stops because a scenario looks wrong or does not match the API,
sort that out before it continues. Do not let it code around the problem.

### 3. Raise a pull request and merge it

Raise a pull request and merge it into `main`.

## Rules

- Do not change the backend, the API or the change's specs.
- Do not add customer fields or restyle unrelated pages.
- Send all backend calls through `frontend/src/lib/api.ts`.
- Vitest tests must stub HTTP and not need a running backend.
- Never weaken a test or scenario to make it pass.

## Optional stretch

Write a skill that turns a `WEB-n` scenario into a recorded browser check.

## How you know you are done

- The pull request is merged into `main`, and it did not change the specs.
- Every frontend task in `tasks.md` is ticked on `main`.
- Every `WEB-n` scenario has a passing Vitest test named with its ID and a
  browser check, or a reason it cannot be checked in a browser.
- Lint and the production build pass.
- You can show each `WEB-n` behaviour in a browser, and explain which
  scenarios needed a browser check as well as a test, and why.

---

## Supplement: talking pitch and step-by-step prompts

### Talking pitch

- "A working API is not yet a usable feature. We need the complete customer
  journey: select a name, view current details and return to the list."
- "Approved scenarios define the behavior. Vitest checks controlled cases;
  a real browser checks routing, integration and what the user actually sees."
- "Copilot delivers the frontend and evidence. A human reviews and merges."

### Steps

- **1. Inspect with the skill, without implementing.** Send:

  ```text
  Use openspec-apply-change for add-customer-details, customer-web only.
  Verify the approved change and backend implementation are on origin/main.
  Read the change and frontend instructions. Report remaining frontend tasks,
  WEB-n coverage and proposed files. Stop before edits, task ticks or a PR.
  ```

- **2. Approve frontend delivery.** Send:

  ```text
  Use the Frontend Engineer agent to deliver the approved customer-web plan
  with openspec-apply-change on a separate frontend branch from current main.
  Preserve WEB-7 through WEB-16 and cover each with scenario-named Vitest tests
  using stubbed HTTP. Keep calls in the typed API client.
  Deliver name links, fresh detail loading, all error states and persistent
  back navigation. Preserve existing list/create behavior.
  Update affected README guidance; tick only fully completed frontend tasks.
  Do not change backend code or specs, commit, push or create a PR yet.
  ```

- **3. Run automated and browser checks.** Send:

  ```text
  Use frontend-smoke-test: run lint, the full Vitest suite and production build.
  Use a disposable backend database and real browser for the existing smoke
  checks and every WEB-7 through WEB-16 scenario, including every listed variant.
  Check reopening, direct entry, stale-data prevention, invalid IDs, delayed
  responses, HTTP 500, network failure and back navigation from every state.
  Identify intercepted responses separately from healthy real-API checks.
  Record actual results; close the browser and stop only processes you started.
  Report blockers honestly. Do not open a PR.
  ```

- **4. Inspect the evidence before authorizing a push.** Send:

  ```text
  Show the proposed file list and one evidence row per WEB-n scenario:
  actual Vitest test names, commands/output, browser actions and observations.
  Include all variants; a blocked or unrun check is not a pass.
  Confirm no backend or scenario changes and no unrelated styling.
  Stop for my review; leave unfinished tasks unchecked.
  ```

- **5. Authorize the PR only when satisfied.** Send:

  ```text
  Commit and push only the reviewed frontend delivery to its own branch.
  Open one PR to main using every section of the repository template.
  Use Refs #1, include scenario evidence and actual command output, and validate
  the drafted body with the PR checker before submitting it.
  Read the PR back to verify its body and file list. Do not merge, archive or
  close the feature.
  ```

- **6. Human reviews and merges** after the required checks pass. In a fork,
  substitute the actual feature issue number for `#1`.

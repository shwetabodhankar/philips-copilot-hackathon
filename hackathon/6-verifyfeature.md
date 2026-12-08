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

---

## Supplement: talking pitch and step-by-step prompts

### Talking pitch

- "Implementation is a claim; verification checks that claim against the
  approved behavior on main."
- "We observe every scenario over HTTP or in a real browser. Tests and green CI
  support the evidence, but do not replace it."
- "Only a verified feature is archived. QA reports gaps; it does not rewrite
  the contract or quietly fix the implementation."

### Steps

- **1. Confirm readiness without changing anything.** Send:

  ```text
  Use the QA Engineer agent for add-customer-details.
  Confirm both implementation PRs are merged into current main.
  Read the approved change, both delta specs and tasks.
  Use openspec-verify-change and report completeness, correctness and coherence.
  Confirm findings against evidence. Do not fix code or archive yet.
  ```

- **2. Verify every scenario live.** Send:

  ```text
  Verify every approved API-n scenario over real HTTP and every WEB-n scenario
  in a real browser, including all boundary and failure variants.
  Use disposable SQLite data, not customers.db; set up each scenario's GIVEN.
  Record pass/fail/blocked with actual requests, responses and browser outcomes.
  Stop processes you started and close the browser.
  If any scenario is not pass or a CRITICAL finding remains, stop without
  archiving or changing code, tests or scenarios.
  ```

- **3. Review any gaps.** If there are real failures, send:

  ```text
  List each confirmed gap, affected scenario IDs and observed evidence.
  Recommend whether backend or frontend delivery owns the fix.
  Do not implement fixes or change the contract. Keep fixes in separate PRs;
  verification must be repeated on main after those fixes are merged.
  ```

- **4. Authorize archival only after all scenarios pass.** Send:

  ```text
  Use openspec-archive-change for add-customer-details on a separate branch.
  Sync the delta requirements into the living specs; never archive without sync.
  Preserve scenario IDs, Delivers lines and unaffected living requirements.
  Run strict OpenSpec validation and list the resulting specs.
  Show the archive/spec diff and verification evidence. Stop before a PR.
  ```

- **5. Review the archive diff, then authorize its PR.** Send:

  ```text
  Commit and push only the reviewed archive and living-spec changes.
  Open the archive PR to main using the full repository template and Closes #1.
  Include one verdict/evidence row per API-n and WEB-n scenario and actual
  validation output. Validate the body, then read the submitted PR back.
  Do not change application code, approve or merge the PR.
  ```

- **6. Human merges** after review and checks. Confirm the feature issue closes
  and the scenarios appear in the living specs on `main`. In a fork, use its
  actual feature issue number instead of `#1`.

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

## Supplement: teaching pitch and practical walkthrough

### Talking pitch

> "An API returning customer data is not yet a usable customer-details feature.
> A user needs to select a name, see that person's current details, understand
> loading or failure states, and get back to the list.
>
> In this exercise, we give the Frontend Engineer an approved contract rather
> than asking it to guess the UI. The OpenSpec scenarios say what must happen;
> the agent implements only the frontend and gathers evidence.
>
> Vitest gives us repeatable checks with controlled HTTP responses. The browser
> tells us whether routing, the real API, visible messages and navigation work
> together. We need both: a passing isolated test is not proof of a working
> user journey.
>
> Our job is to inspect the evidence, question gaps and review the pull request.
> The agent delivers the work; a human decides whether it is ready to merge."

### What students are trying to achieve

Deliver the browser side of **View customer details**:

1. Select a customer name in the list.
2. Open that customer's separate details page.
3. Retrieve the current first name, last name and email from the API.
4. Handle loading, missing customers, invalid IDs and failed requests clearly.
5. Return to the list even after opening a detail URL directly.

Do not add another backend endpoint, authentication, editing, extra fields or
a redesign. Do not copy list data into the details page and call it a fresh
API response.

### Step 1: establish a safe starting point

Confirm that the approved change and its backend implementation have actually
been merged into `main`. Checked task boxes on an unmerged backend branch are
not enough. If either input is absent, stop and ask the facilitator for the
approved plan or the reviewed backend delivery.

Keep unrelated work safe. The following PowerShell commands are optional
terminal equivalents of inspecting your worktree and creating a frontend
branch from the latest remote `main`. Run them from the repository root.

```powershell
git status --short
```

If that prints changes, preserve or finish that work before switching branches;
do not discard it or include it in the frontend delivery. Only with a clean
worktree:

```powershell
git fetch origin
git switch --no-track -c feat/customer-details-web origin/main
git branch -vv
openspec status --change add-customer-details --json
openspec instructions apply --change add-customer-details --json
```

Use an unused branch name if that name already exists. `--no-track` avoids
accidentally setting `origin/main` as this branch's push destination. OpenSpec's
planning status alone does not prove that the backend implementation is merged.

### Step 2: read the contract and make a coverage checklist

Read these inputs before allowing implementation:

- The change's [proposal](../openspec/changes/add-customer-details/proposal.md),
  [design](../openspec/changes/add-customer-details/design.md),
  [frontend spec](../openspec/changes/add-customer-details/specs/customer-web/spec.md)
  and [task list](../openspec/changes/add-customer-details/tasks.md).
- The live feature issue referenced by the proposal, for business context.
- The [Frontend Engineer definition](../.github/agents/frontend-engineer.agent.md)
  and the source/test conventions linked in the original brief.
- The existing typed client, customer list, home page and frontend tests.

The approved `customer-web` scenarios remain the expected behavior. Do not
renumber or replace them. For the supplied change, the coverage checklist is:

| Scenario | What the learner must be able to demonstrate |
| --- | --- |
| WEB-7 | Selecting Grace's name opens `/customers/2`, not Ada's page. |
| WEB-8 | Opening and reopening retrieve Grace's newly stored email, not the old list value. |
| WEB-9 | Directly opening `/customers/1` works without first loading the list. |
| WEB-10 | A customer removed after appearing in the list shows "Customer not found", without stale details. |
| WEB-11 | `abc`, `1.5`, `0`, `-1` and `2147483648` show "Invalid customer ID"; an API 400 has the same presentation. |
| WEB-12 | A delayed response shows "Loading customer..." without the previous customer's details, then displays the successful response. |
| WEB-13 | HTTP 500 and network failure each end loading and show the approved failure alert, without customer details. |
| WEB-14 | The top-left "Back to customers" control returns to `/` after list navigation. |
| WEB-15 | The same control returns to `/` after direct entry, without relying on browser history. |
| WEB-16 | The control works during loading and every listed error state, including both request-failure variants. |

This table is a reading aid, not a substitute for the full Given/When/Then
examples. If the approved change differs, resolve that difference before coding.

### Step 3: start the Frontend Engineer with a review checkpoint

Select the supplied **Frontend Engineer** agent in your Copilot interface, or
delegate the frontend delivery to it using that interface's agent capability.
Give it the change name `add-customer-details` and limit the work to the
`customer-web` task group.

For the first checkpoint, have it explain the scenario-to-test mapping and
proposed files before editing. Check that it will:

- use `openspec-apply-change` for the frontend group only;
- keep backend code, API contracts, approved scenarios and backend task boxes
  unchanged;
- route all backend calls through `frontend/src/lib/api.ts`;
- use Vitest tests named with their `WEB-n` IDs, with stubbed HTTP and no
  dependency on a running API;
- stop for human review before committing, pushing or opening a pull request.

There is no frontend `tdd` skill to create for this exercise. The repository's
`tdd` skill is backend-specific; frontend delivery uses Vitest and browser
checks under the Frontend Engineer's instructions.

### Step 4: deliver the approved frontend tasks

After reviewing the mapping, let the agent work through the frontend task
group, keeping the checkpoints and boundaries above:

1. Extend the typed API client and its tests for individual retrieval,
   fresh requests and distinct 400/404/request-failure handling.
2. Add name-based navigation in the customer list while preserving email
   `mailto:` links.
3. Add the detail route and tests for opening, reopening and direct entry.
4. Cover the loading and error states, including route changes that must not
   leave another customer's details visible.
5. Cover the persistent back control in success, loading and error states.
6. Update the README's browser guidance to match the delivered UI.
7. Complete the full frontend checks and real-browser verification.

These are delivery checkpoints, not replacement task descriptions. Tick only
frontend tasks whose full behavior and required evidence are complete. If an
API mismatch or ambiguous scenario is found, stop for agreement rather than
changing the backend or weakening the contract.

### Step 5: inspect the automated test evidence

For a focused run of scenario-labelled tests:

```powershell
npm test --prefix frontend -- -t "WEB-"
```

Check which tests actually ran; a successful command with no relevant tests
is not coverage. Then run all required frontend checks:

```powershell
npm run lint --prefix frontend
npm test --prefix frontend
npm run build --prefix frontend
```

If packages are missing, use the repository's documented dependency setup
before retrying. Do not install a different test framework to bypass a failure.
Record exact commands and actual output, including failing or skipped checks.

Vitest uses stubbed HTTP. Review that each response stub has the status and
response fields the case needs, that globals are restored between tests, and
that assertions check visible behavior rather than component internals.
Frontend delivery does not require inventing red evidence for already-passing
behavior.

### Step 6: verify the UI against the API in a real browser

Use `frontend-smoke-test`. It covers lint, the full Vitest suite, a production
build, and the existing list/add/invalid-input browser checks. It does **not**
automatically prove the new detail scenarios: the agent must also demonstrate
every WEB-7 through WEB-16 case and record the observations.

Use a disposable local database for browser fixtures, not `customers.db`.
If the agent is starting the apps, have it use the same arrangement; do not
start duplicate servers on the same ports. Optional PowerShell setup in a
fresh API terminal:

```powershell
$db = Join-Path $env:TEMP ("customer-web-" + [guid]::NewGuid().ToString("N") + ".db")
$env:ConnectionStrings__Default = "Data Source=$db"
$env:SeedData__Enabled = "true"
Write-Output "Browser-test database: $db"
dotnet run --project backend\src\CustomerManagement.Api
```

Keep the database path for cleanup. In a separate terminal, check the API and
start the frontend:

```powershell
curl.exe -i http://localhost:5154/customers
curl.exe -i http://localhost:5154/customers/1
npm run dev --prefix frontend
```

With starter seeding enabled, both GET requests should return 200. If retrieval
is missing, stop; do not implement it as part of this frontend task. Wait for
the frontend at `http://localhost:3000` before browser checks.

Prepare the approved Ada/Grace examples in the disposable fixture database;
do not assume starter seed records match every scenario. For changed or removed
records, use test-data setup outside production code, not new update/delete
endpoints. Use browser response interception for controlled delayed, 400, 404,
500 and network-failure variants; do not break or edit the backend to simulate
them. Keep healthy navigation and retrieval checks connected to the real API,
and record which checks used intercepted responses.

Inspect the browser output and console, not just the agent's summary. Clear
interceptions before repeating healthy checks. If browser tooling is unavailable,
record that blocker; do not substitute Vitest output or mark browser-dependent
tasks complete.

Close the browser when finished. Stop only the app processes started for these
checks, then remove only the disposable database and any associated SQLite
sidecars at the recorded path. Do not delete the learner's normal database.

### Step 7: review the files and per-scenario evidence

Review the proposed diff before authorizing a push or pull request:

```powershell
git diff --check
git diff --stat origin/main
git diff origin/main
git status --short
```

Inspect new untracked files too; they do not appear in an ordinary diff until
added. Expect changes limited to frontend source/tests, directly affected
README guidance and frontend checkboxes in the change's task list. Investigate
backend edits, changed scenarios, generated output or unrelated styling.

Require one completed evidence row per scenario, using actual test names and
observations rather than a blanket "all passed":

| Scenario | Actual Vitest test name(s) | Browser setup/action | Observed result and evidence |
| --- | --- | --- | --- |
| WEB-n | Tests actually executed | Real API or stated interception; action performed | Actual visible outcome, plus any blocker |

Use a separate row for each of WEB-7 through WEB-16. Include all variants within
each scenario, especially reopening, both failure types and back navigation
from each state. Explain why isolated tests alone would miss routing,
integration or navigation problems.

### Step 8: prepare the frontend pull request for human review

Only after explicit approval, have the Frontend Engineer commit and push the
frontend changes and open one pull request against `main`. The first push must
set the frontend branch's own upstream, not target `main`:

```powershell
git push --set-upstream origin feat/customer-details-web:feat/customer-details-web
```

Substitute the actual branch name if different. A push updates a branch;
opening a pull request is a separate action.

Use the full [pull request template](../.github/pull_request_template.md), put
`Refs #1` in Linked issue for this repository's feature, and include the actual
commands, output and scenario evidence in the required sections. In a fork,
use the feature number referenced by its approved proposal. Do not use a
closing keyword for frontend delivery.

Save the filled PR body outside the repository. Validate it before submission;
for example, if it is saved as `customer-details-web-pr.md` in your temporary
directory:

```powershell
$prBody = Join-Path $env:TEMP "customer-details-web-pr.md"
$env:PR_BODY = Get-Content -Raw -LiteralPath $prBody
node scripts\check-pr-template.mjs
```

Require exit code 0, then read the submitted PR back to confirm its body,
linked issue and file list. Check the actual required CI checks; do not infer
success from a local run.

A human reviews and merges once the evidence and required checks are
satisfactory. The Frontend Engineer must not approve or merge its own work,
archive the change or close the feature issue.

### Closing pitch

> "We have not just generated a page. We have connected approved behavior to
> tests, a working browser journey and evidence a reviewer can inspect.
> Copilot helped deliver the change; the contract and the human review kept
> that delivery accountable."

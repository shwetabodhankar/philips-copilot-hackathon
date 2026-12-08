# Write a TDD skill and deliver the backend test-first

## The challenge

Write a `tdd` skill that makes Copilot work test-first with MSTest, one
scenario at a time. Then use the supplied **Backend Engineer** agent, which
follows that skill, to deliver the backend of the OpenSpec change
`add-customer-details`.

Your deliverables are:

- a `tdd` skill in `.github/skills/tdd/SKILL.md`;
- a merged pull request delivering the change's backend task group, with red
  and green test evidence for every `API-n` scenario in the change.

Keep the skill short and precise so that you leave time to deliver the
backend.

## Starting point

The backend is a .NET 10 Minimal API in `backend/src/CustomerManagement.Api`.
Its unit tests are plain MSTest in `backend/tests/CustomerManagement.UnitTests`
and include HTTP-level tests that use the existing `CustomerApiFactory`. The
[repository instructions](../.github/copilot-instructions.md) describe the
test conventions and commands.

Your `main` branch has an approved OpenSpec change, `add-customer-details`,
for the feature issue **View customer details from the customer list**. The
scenarios in `openspec/changes/add-customer-details/specs/customer-api/spec.md`
are the expected API behaviour, each with an `API-n` ID, and the change's
`tasks.md` has a backend (`customer-api`) task group. Read both. If your
repository does not have the change, ask your facilitator for the reference
change rather than writing your own scenarios.

The Backend Engineer agent is in `.github/agents/backend-engineer.agent.md`.
It delivers the backend of an approved OpenSpec change as one pull request.
It works through the backend task group with the `openspec-apply-change`
skill, which ticks each task in `tasks.md` as it completes it, and relies on
a skill named `tdd` for how to test and implement, which does not exist until
you write it. The OpenSpec skill runs the OpenSpec CLI:
`openspec --version` should print `2.1.1`. If it is missing, install it with
`npm install -g @fission-ai/openspec@2.1.1` (Node.js 22.20 or later).

## What you need to achieve

### Write the `tdd` skill

Use Copilot to write the skill. Put it at `.github/skills/tdd/SKILL.md` with
YAML frontmatter whose `name` is `tdd`, matching its folder, and a
`description` that says when to use it. The skill must make an agent:

1. Read the change's `customer-api` scenarios and treat them as fixed. It
   never rewrites, drops or invents a scenario, and it stops and reports when
   one is unclear or contradicts the code.
2. Work one scenario at a time: red, then green, then refactor, before
   starting the next.
3. Cover each scenario with one or more MSTest unit tests in
   `backend/tests/CustomerManagement.UnitTests`. Each test name starts with
   the scenario ID without its hyphen and carries the ID as a test category,
   for example `API2_...` with `[TestCategory("API-2")]`, and otherwise
   follows the project's test conventions.
4. Write the tests before the production change, run them and show the
   failing output. Only a test failing on the expected behaviour counts; a
   compile error, missing test or environment problem does not. If a scenario
   is already met, record the passing test as pre-existing coverage instead.
5. Make the smallest production change that makes the tests pass, show the
   passing output, then refactor with the tests still green. Run the whole
   backend test suite once every scenario is done.
6. Record one evidence row per scenario, giving its `API-n` ID, the tests,
   and the actual red and green output, with the commands run, ready for the
   pull request's evidence table.
7. Stay backend-only: plain MSTest, no Gherkin, no browser automation and no
   changes to the change's specs.

Check the skill yourself before you use it. If it is vague about what counts
as a failing test, or lets the agent change the scenarios, the evidence it
produces cannot be relied on.

If Copilot does not list your new skill, run `/skills reload` to make it
visible.

### Deliver the backend

Ask the Backend Engineer to deliver the backend for `add-customer-details`.
Watch the red step: each new test should fail on the missing behaviour before
any production code changes. Then check the green run and the full suite.

The agent raises a pull request into `main`. Before you merge it, check that:

- its evidence table has a row for every `API-n` scenario in the change, with
  the tests that cover it, a genuine failing run and a passing run;
- it ticks the backend task group in the change's `tasks.md`, and no frontend
  tasks.

When the required checks are green, review the code and merge it yourself.

## Constraints

- Keep to the change's `customer-api` scenarios. Do not add frontend changes,
  extra endpoints or other scope.
- Do not edit the change's specs, proposal or design to fit the
  implementation. If a scenario looks wrong, stop and raise it.
- Follow the existing Minimal API patterns, including Swagger metadata and
  problem-style error responses.
- Tests must not depend on a running API or your local database.
- Do not weaken a test or scenario to make it pass. Agents do not merge; you
  do.

## How you know you are done

- `.github/skills/tdd/SKILL.md` is on `main`, its frontmatter parses and it
  covers the seven required behaviours.
- The pull request is merged into `main`.
- Every `API-n` scenario in the change has a test named for it on `main`, and
  the pull request's evidence shows a genuine failing run before the change
  (or pre-existing coverage) and a passing run after it.
- The backend task group in `openspec/changes/add-customer-details/tasks.md`
  is ticked on `main`.
- For each scenario, `dotnet test --filter "TestCategory=API-n"`, using its
  ID, runs that scenario's tests and they pass. The full backend test suite
  also passes on `main`.

---

## Supplement: talking pitch and step-by-step prompts

### Talking pitch

- "The approved scenarios define what to build; the `tdd` skill defines how to
  prove it one behavior at a time."
- "Red must show missing behavior, not a broken build. Green proves the fix.
  Already-passing behavior is pre-existing coverage, not a reason to fake red."
- "Copilot delivers backend code and evidence. A human checks the scope,
  reviews the PR and decides when to merge."

### Steps

Use the prompts in your preferred Copilot interface. Optional commands below
use PowerShell from the repository root. The approved change must be available;
if it is missing, request the reference change rather than inventing scenarios.

- **1. Inspect the approved backend plan.** Send:

  ```text
  Use openspec-apply-change for add-customer-details, customer-api only.
  Read the approved change, API spec, backend tasks and repository instructions.
  Report API-9 through API-13, existing tests, completed tasks and proposed files.
  If delivery already exists, report its coverage and any remaining gaps honestly.
  Stop before file edits, task ticks, production changes or a PR.
  ```

  Optional CLI checks; the skill obtains its own detailed apply instructions:

  ```powershell
  openspec --version
  openspec show add-customer-details
  ```

- **2. Write or review the `tdd` skill.** Send:

  ```text
  Read hackathon/3-tddbackendtask.md and the Backend Engineer agent definition.
  If .github/skills/tdd/SKILL.md is missing, write that skill only.
  If it exists, review it first; do not overwrite reviewed work.
  Cover all seven required behaviors: fixed scenarios; one-at-a-time
  red/green/refactor; isolated MSTest using CustomerApiFactory; named/category
  coverage; genuine behavioral red or honest pre-existing passes; full backend
  suites/smoke checks; and scenario-level evidence with backend-only boundaries.
  Confirm it can actually be loaded. Stop before application or test changes.
  ```

  Review the skill's wording and loadability before authorizing delivery.
  The skill is a procedure, not permission to change the approved contract.

- **3. Observe the first red checkpoint.** Send:

  ```text
  Use the Backend Engineer agent with tdd and openspec-apply-change for
  add-customer-details, customer-api only, on a separate backend branch.
  Start with API-9. Write only its missing MSTest unit coverage, reuse
  CustomerApiFactory and run its category.
  Show the exact command, discovered test names and actual assertion failure.
  Explain why it is missing behavior, not compilation, setup or zero tests.
  If it already passes, record pre-existing coverage; never manufacture red.
  Stop before production edits, task ticks, commits or a PR.
  ```

  Run the same focused check yourself if useful:

  ```powershell
  dotnet test backend\tests\CustomerManagement.UnitTests --filter "TestCategory=API-9" --logger "console;verbosity=detailed"
  ```

- **4. Approve green and the remaining backend scenarios.** Send:

  ```text
  Continue only unfinished customer-api delivery using the reviewed tdd skill.
  Make API-9 green, then complete API-10 through API-13 one at a time:
  tests first, actual behavioral red or pre-existing coverage, minimal green,
  then useful refactoring with tests still passing.
  Preserve every approved scenario and existing list/create behavior.
  Write unit tests, not acceptance tests. Update Swagger and affected README
  guidance. Tick only fully completed backend tasks; leave frontend unchanged.
  Stop for review before committing, pushing or creating a PR.
  ```

  Substitute the current scenario category in the focused command above;
  do not implement every scenario before recording its before-run evidence.
  If the whole backend is already delivered, do not repeat or undo it.

- **5. Run regression and live smoke checks.** Send:

  ```text
  Use backend-smoke-test after the scenario tests pass.
  Run both full backend suites, then check every API-9 through API-13 variant
  over live HTTP, plus existing list/create/invalid-create and Swagger checks.
  Use a disposable SQLite database, never customers.db, and prepare each GIVEN.
  Record actual status codes, bodies and Swagger metadata; do not infer passes
  from startup messages. Stop only the API process you started and clean up
  its disposable database. Report failures and unrun checks. Do not open a PR.
  ```

  Automated commands:

  ```powershell
  dotnet test backend\tests\CustomerManagement.UnitTests
  dotnet test backend\tests\CustomerManagement.AcceptanceTests
  ```

- **6. Review evidence before authorizing publication.** Send:

  ```text
  Show the proposed file list and one evidence row per API-9 through API-13:
  actual test names, exact commands, red or pre-existing results, green output
  and live observations, including every boundary variant.
  Confirm no frontend, acceptance-test source, scenario, proposal or design
  changes; only completed backend task ticks are allowed.
  Draft the full PR body outside the repository and report its path.
  Stop for my review before committing, pushing or creating a PR.
  ```

  Validate the reviewed draft using the reported path:

  ```powershell
  $prBodyPath = Read-Host 'Enter the path to the completed PR body'
  $env:PR_BODY = Get-Content -Raw -LiteralPath $prBodyPath
  node scripts\check-pr-template.mjs
  ```

- **7. Authorize the backend PR only when satisfied.** Send:

  ```text
  Commit and push only the reviewed backend delivery on its own branch.
  Open one PR to main using the full repository template and the validated body.
  Use Refs #1, substituting the actual feature issue number in a fork.
  Include every scenario's evidence and actual command output.
  Revalidate the body before submission and read the saved PR back to verify
  content, labels and scope. Do not merge, archive, close the feature or start
  frontend work.
  ```

  Human review and merge follow the required checks. Keep the feature open;
  merging a backend implementation does not complete the entire feature.

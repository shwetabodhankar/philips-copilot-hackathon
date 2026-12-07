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

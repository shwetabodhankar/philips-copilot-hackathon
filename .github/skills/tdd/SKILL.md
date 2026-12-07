---
name: tdd
description: Use when implementing an approved OpenSpec customer-api task group with plain MSTest, one scenario at a time, using red-green-refactor and recorded scenario-level evidence.
---

# Backend test-driven development

## 1. Read the fixed contract

Read the selected change's proposal, design, backend tasks and
`specs/customer-api/spec.md`, plus the repository's
[API conventions](../../instructions/backend-api.instructions.md) and
[unit-test conventions](../../instructions/backend-unit-tests.instructions.md).
The approved `API-n` scenarios are the source of expected behavior; existing
implementation and assumptions are not substitutes.

Never rewrite, remove, renumber, weaken or invent scenarios. Stop and ask when
a scenario is unclear or conflicts with another requirement. Missing
implementation is expected during TDD, not a reason to change the contract.

## 2. Work one scenario at a time

Complete red, green and any useful refactoring for the current scenario before
starting the next. Honor requested human-review checkpoints. If resuming work,
inspect existing tests and evidence before deciding which stage remains.

## 3. Write isolated MSTest unit tests

Cover each scenario with one or more tests in
`backend/tests/CustomerManagement.UnitTests`. Use plain MSTest, Arrange/Act/Assert,
async `Task` tests where appropriate, and `[DataRow]` for input variants.
Start test names with the scenario ID without its hyphen, for example
`API2_Description`, and add `[TestCategory("API-2")]`.

Reuse `CustomerApiFactory` from the existing unit tests. Create and dispose a
factory per test with `await using`, retaining its isolated in-memory SQLite
and disabled seeding unless the scenario needs seed data. Tests must not
depend on a running API, local database, shared mutable state or execution order.
Assert the scenario's observable status, fields and boundaries, not just that
a request completed. Prepare fixture data without adding production features.

## 4. Prove red before changing production behavior

Write the scenario's tests first. From the repository root, run the focused
command below, substituting the actual scenario ID for `API-n`:

```powershell
dotnet test backend\tests\CustomerManagement.UnitTests --filter "TestCategory=API-n"
```

Confirm the intended tests were discovered and show the actual assertion
failure caused by missing expected behavior before implementing it. Build,
restore, environment, inconclusive/skipped-test and zero-discovered-test
results are not behavioral red evidence; resolve or report those blockers.

If the approved tests already pass, record the before-run as pre-existing
coverage. Never break working code or weaken assertions to manufacture red.
Check for false positives, such as a missing route returning the same 404
expected for a missing record.

## 5. Make green, then refactor safely

Make the smallest production change that satisfies the current scenario.
Rerun the same tests and show their actual passing output. Refactor only when
useful, keeping tests green, and run affected regressions before proceeding.
Never weaken a test to make the implementation pass.

After all scenarios, run both complete backend suites:

```powershell
dotnet test backend\tests\CustomerManagement.UnitTests
dotnet test backend\tests\CustomerManagement.AcceptanceTests
```

Complete [backend-smoke-test](../backend-smoke-test/SKILL.md) before declaring
backend delivery complete. Use a disposable database for live checks, verify
the selected change's new endpoint behavior as well as existing smoke checks,
and stop only the API process started for verification. Report failures and
unrun checks explicitly.

## 6. Preserve evidence per scenario

Keep temporary logs outside the repository. Maintain one row per scenario:

| Scenario | Actual test names | Exact commands | Red or pre-existing coverage | Green |
| --- | --- | --- | --- | --- |
| API-n | Tests covering this scenario | Commands actually run | Actual failure output and reason, or actual before-run pass | Actual passing output |

Preserve evidence before later changes overwrite it. Include commands and
relevant actual output in the PR template's fenced evidence blocks when PR
creation is authorized. Never fabricate results or claim unrun checks passed.

## 7. Stay inside the authorized backend scope

Use existing Minimal API and nullable-safe C# patterns. No Gherkin, browser
automation, frontend work, extra endpoints or acceptance-test authoring.
Running the existing acceptance suite is required; changing its source is not.
Do not modify specs, proposal, design or the feature issue. During authorized
delivery, tick only completed backend tasks, never frontend tasks.

This skill does not authorize implementation, task edits or PR creation by
itself. Respect requests limited to review, skill authoring or a red-only
checkpoint. Never merge a PR, archive the change or close the feature.

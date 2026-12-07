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

## Supplement: teaching pitch and practical guidance

The original exercise above is unchanged. The following material provides
additional explanation and command examples without starting the exercise.

### Talking pitch: why are we doing this?

> We are not just asking AI to build an endpoint and then write tests that
> agree with its own code. We are teaching it to demonstrate missing behavior
> first, then make the smallest change that satisfies an agreed requirement.
> You define the working discipline in a reusable skill, watch the evidence,
> and decide whether the result deserves to be merged.

TDD means **test-driven development**. Work one behavior at a time:

```text
Approved API scenario
        |
        v
Write a test --> RED: observe the expected behavioral failure
                         |
                         v
                GREEN: implement enough to pass
                         |
                         v
                REFACTOR: improve safely, if needed
                         |
                         v
                   Next scenario
```

The three parts have different jobs:

| Part | Its job | Your responsibility |
| --- | --- | --- |
| OpenSpec change | Defines what the API must do | Understand the scenarios and preserve their meaning |
| `tdd` skill, which you author | Defines how development proceeds | Check that it requires real failures and honest evidence |
| Backend Engineer | Delivers the backend task group as a PR | Review tests, code, evidence and scope before merging |

A green test is useful only if it checks the required behavior. Being able
to explain why it failed before the change is part of the learning outcome.

### Step-by-step workflow: commands and copy-paste prompts

The commands below are PowerShell examples to run when you undertake the
exercise, not evidence that checks have already passed. Equivalent commands
in another shell are fine. They support your investigation and verification;
you still author the skill, decide what each test proves and review the result.

Run PowerShell blocks in a terminal. Paste the plain-text prompts into
Copilot, not the terminal. Stop at each review checkpoint before continuing.

#### Step 1: Establish a safe starting point

Start at the repository root with a clean working tree. Keep unrelated
walkthrough documentation changes separate from the backend delivery PR.
Check your branch before creating another one:

```powershell
git status --short
git branch --show-current
```

If you still need a backend branch, create one from the approved change on
the latest remote `main`:

```powershell
git fetch origin
git switch --no-track -c feat/customer-details-api origin/main
```

Do not run the branch-creation command again if that branch already exists.
Confirm the required tools and planning input:

```powershell
dotnet --version
openspec --version
openspec validate add-customer-details --strict
openspec status --change add-customer-details
```

The .NET SDK must be 10 and OpenSpec must be `2.1.1`. Planning artifacts being
complete does not mean the backend has been implemented. If the approved
change is absent, obtain the facilitator's reference change before proceeding.

#### Step 2: Read the approved scenarios

Read the [API delta](../openspec/changes/add-customer-details/specs/customer-api/spec.md)
and [task groups](../openspec/changes/add-customer-details/tasks.md), not just
their filenames. The reference change currently contains:

| Scenario | Behavior to prove |
| --- | --- |
| API-9 | Return the selected customer's current record, not another customer or an old email |
| API-10 | Return 404 for a valid ID whose customer is missing |
| API-11 | Accept IDs 1 and 2147483647 as valid; absent records still return 404 |
| API-12 | Return 400 for malformed IDs such as `abc` and `1.5` |
| API-13 | Return 400 for out-of-range IDs such as `0`, `-1` and `2147483648` |

Use the approved spec as the contract if the facilitator's reference differs.
For each scenario, explain the data setup, the request and the observable
assertions before accepting an agent's test. Include status, returned field
values and the absence of an unrelated customer record where applicable.

Prepare data through `CustomerApiFactory` and its isolated database. For
freshness, change the test database record; do not add an update endpoint.
Review the seven skill requirements above before starting Backend Engineer.
Its delivery scope is only the backend group of `add-customer-details`.

#### Step 3: Create the `tdd` skill with Copilot

The skill is a Markdown instruction file, not a C# class, test project or
package to install. You create it in the repository so Backend Engineer can
load the same development discipline for each scenario.

**Recommended: paste this into Copilot.** This requests only the skill file,
not the backend implementation:

```text
Create .github/skills/tdd/SKILL.md for this repository.
If the file already contains instructions, review it and report gaps
instead of overwriting it. If it is empty, fill it.

First read hackathon/3-tddbackendtask.md, the backend unit-test and API
instructions, and .github/agents/backend-engineer.agent.md.

Use YAML frontmatter with name: tdd and a description explaining when
to use the skill. Keep its body concise and reusable across approved
OpenSpec customer-api changes rather than copying this feature's scenarios.

Make the skill require:
1. Read the selected change's approved API-n scenarios as fixed contracts.
   Never rewrite, remove or invent scenarios. Ask about real ambiguity.
2. Work one scenario at a time: red, green, then useful refactoring.
3. Use plain MSTest unit tests, scenario-prefixed names and matching
   TestCategory values. Reuse CustomerApiFactory and isolated SQLite.
4. Write tests before production behavior changes. Run them and record
   the expected assertion failure. Build/setup errors or zero discovered
   tests do not count as red. Record already-passing behavior honestly.
5. Make the smallest production change, run the same tests until green,
   refactor safely and run the complete backend suites at completion.
6. Preserve one evidence row per scenario with actual commands, test
   names, failing or pre-existing results, and passing output.
7. Stay backend-only. Do not write acceptance tests, change specs,
   implement frontend work, merge PRs or close the feature.

Require backend-smoke-test before declaring backend delivery complete.
Do not implement the endpoint, write tests, tick tasks or open a PR now.
Stop after creating or reviewing the skill and explain how it covers
the seven requirements.
```

**Alternative: create the file manually.** Use this only if you are not
having Copilot create it. From the repository root:

```powershell
if (Test-Path .github\skills\tdd\SKILL.md) {
    throw 'The tdd skill already exists. Review it instead of overwriting it.'
}
New-Item -ItemType Directory -Force -Path .github\skills\tdd | Out-Null
New-Item -ItemType File -Path .github\skills\tdd\SKILL.md | Out-Null
```

Open `.github/skills/tdd/SKILL.md` in your editor. Begin with this frontmatter
and title; this is only a starting structure, not the completed skill:

```markdown
---
name: tdd
description: Use when implementing an approved OpenSpec customer-api task group test-first with MSTest and scenario-level red-green-refactor evidence.
---

# Backend test-driven development
```

**Write its instructions with Copilot.** Read the seven skill requirements
in the original exercise and the
[backend unit-test conventions](../.github/instructions/backend-unit-tests.instructions.md).
Use those as the criteria for the body you author. Organize it so a reviewer
can identify:

| Skill section | What the instructions must settle |
| --- | --- |
| Read the contract | Which approved files to read, why scenarios are fixed, and when to stop for clarification |
| One-scenario development cycle | Test-first ordering, what qualifies as red, minimal green and safe refactoring |
| Test conventions | MSTest names/categories, the existing factory and isolated data |
| Evidence | Actual commands and output per scenario, including honest pre-existing coverage |
| Completion and boundaries | Full backend suites, live smoke verification, no frontend/spec changes and no automatic merge |

Do not merely write "follow TDD". Make the pass/fail rules concrete enough
that you can spot a skipped red run, a compile failure presented as red, or a
test that never ran. Do not copy the feature's scenarios into the skill:
it must read the selected change and remain reusable for other backend work.

#### Step 4: Review the skill without starting implementation

Paste this into Copilot after Step 3:

```text
Review .github/skills/tdd/SKILL.md against the seven required behaviors
in hackathon/3-tddbackendtask.md and the backend test conventions.
Do not edit files or start implementing.

Report whether it enforces fixed scenarios, isolated MSTest tests,
correct names/categories, real behavioral red evidence, minimal green,
pre-existing coverage, refactoring, full suites and per-scenario evidence.

Identify any gaps. Confirm whether you can actually load the tdd skill;
do not infer that it loaded just because the file exists.
```

Confirm the YAML block is closed, `name: tdd`
matches the folder, the description explains when to use it, and every one
of the seven requirements is covered. Confirm Copilot actually loads this
file and can identify the fixed-spec, behavioral-red and evidence rules.
File existence alone does not demonstrate that the skill was discovered.

Only after that review should Backend Engineer deliver the backend task
group using `openspec-apply-change` and `tdd`. Keep skill authoring separate
from application implementation so you can inspect the working rules first.
The authored skill must be included in the eventual delivery PR unless it
has already landed on `main`.

#### Step 5: Hand off to Backend Engineer and inspect the first red run

Use the supplied Backend Engineer agent in your Copilot interface. First
request a bounded red-only checkpoint:

```text
Use the repository tdd skill and openspec-apply-change for
add-customer-details, customer-api task group only.

Read the approved change, its API spec, backend tasks and repository
instructions. Start with API-9. Write only its MSTest unit test coverage,
reuse CustomerApiFactory and run the API-9 category.

Show the exact command, discovered tests and actual failure output.
Explain why the failure is caused by missing expected behavior rather
than compilation, environment setup or a test that never ran.
If it already passes, report pre-existing coverage honestly.

Stop before changing production code. Do not tick unfinished tasks,
change planning contracts, start frontend work or create a PR.
```

Read the result before continuing. Once satisfied, use this continuation:

```text
Continue delivering only the customer-api task group of
add-customer-details using the reviewed tdd skill.

Make API-9 green, then work through each remaining API scenario
one at a time with red-green-refactor. Record pre-existing coverage
when a scenario already passes; never manufacture a failure.

Preserve the approved scenarios. Write unit tests, not acceptance tests.
Update Swagger and directly affected README documentation.
Tick only completed backend tasks; leave frontend tasks unchecked.

Run both full backend suites and backend-smoke-test, plus live checks
for API-9 through API-13 using a disposable database, not customers.db.
Record actual evidence and stop any API process you started.

Stop for human review with the proposed file list and scenario evidence.
Do not open or merge a PR, archive the change, close #1, or start frontend work.
```

The scenarios in the approved change take precedence if its IDs differ.
Do not continue until any reported ambiguity or real test failure is resolved.

#### Step 6: Inspect and retain each red/green cycle

For example, focus on API-9 with the command below. Substitute the current
scenario ID as you proceed:

```powershell
dotnet test backend\tests\CustomerManagement.UnitTests --filter "TestCategory=API-9"
```

Run it after writing the test but before implementing that behavior. A
missing test, failed restore or compile error is not red evidence. Check
that the intended test actually ran and failed on the expected assertion.
After the smallest production change, run the same command again.

To retain the real output outside the repository:

```powershell
$evidence = Join-Path ([System.IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
New-Item -ItemType Directory -Path $evidence | Out-Null
$scenario = 'API-9'
$phase = 'red'

dotnet test backend\tests\CustomerManagement.UnitTests `
    --filter "TestCategory=$scenario" `
    --logger "trx;LogFileName=$scenario-$phase.trx" `
    --results-directory $evidence 2>&1 |
    Tee-Object -FilePath (Join-Path $evidence "$scenario-$phase.txt")

$testExitCode = $LASTEXITCODE
Write-Output "Exit code: $testExitCode"
Write-Output "Evidence directory: $evidence"
```

After implementation, set `$phase = 'green'` and rerun the `dotnet test`
command through the exit-code reporting lines, keeping the same evidence
directory. Set `$scenario` for each later scenario. Read the text/TRX results:
a nonzero exit code alone does not establish a behavioral failure, and a
zero exit code with no matching tests does not establish a pass.

Do not invent output or use illustrative output as actual PR evidence.

##### Recognize pre-existing coverage and false positives

An unimplemented route can already return 404. Therefore a missing-customer
test can pass even before individual retrieval exists. Review it alongside
the successful-retrieval scenario rather than treating that 404 as proof of
a working endpoint.

Implementing one scenario can also satisfy another. Record a passing
before-run as pre-existing coverage; never break the code just to manufacture
red evidence. Each scenario must still have its own correctly named and
categorized tests and a recorded passing run.

A useful review question is whether an integer route constraint would
produce the required response for malformed IDs. Check the observed behavior
against the spec rather than assuming framework defaults match it.

#### Step 7: Confirm regression and live verification

Once every backend scenario is covered, run both full backend suites:

```powershell
dotnet test backend\tests\CustomerManagement.UnitTests
dotnet test backend\tests\CustomerManagement.AcceptanceTests
openspec validate --all --strict
```

Run existing acceptance tests; do not author new acceptance tests during
delivery. If dependencies are missing, restore the required dependencies and
rerun; do not report the environment failure as a scenario's red result.

Use `backend-smoke-test` for the separate live verification. It runs both
backend suites and checks list/create behavior, validation and Swagger.
Additionally verify the new endpoint's approved success, missing-record and
invalid-ID scenarios. Use a disposable SQLite database for live checks so
normal customer records are not modified. Stop only the API process started
for those checks and clean up its temporary database afterwards.

The MSTest unit tests must still work without that API process running.
If Backend Engineer already ran these exact checks and recorded their output,
review that evidence; the blocks also let you verify the results independently.

#### Step 8: Review the evidence and open the backend PR

Prepare one evidence row per actual scenario:

| Scenario | Actual test names | Before implementation | After implementation |
| --- | --- | --- | --- |
| Each API-n from the approved change | Scenario-named MSTest tests | Actual assertion failure, or explained pre-existing coverage | Actual passing output |

This table describes the required evidence shape; replace it with real
scenario rows and results. Include exact commands and their output inside
the corresponding fenced blocks in the
[PR template](../.github/pull_request_template.md).

Save the completed PR description outside the repository and validate it
before submission. For example, after creating the temporary body file:

```powershell
$prBodyPath = Join-Path $env:TEMP 'customer-details-backend-pr.md'
$env:PR_BODY = Get-Content -Raw $prBodyPath
node scripts\check-pr-template.mjs
```

Require exit code 0. Use `Refs #1` if #1 is the feature linked by your
proposal; substitute its actual number otherwise. Do not close the feature.
Inspect the final changed-file list and confirm:

- The authored `tdd` skill is included or already available on `main`.
- Backend source, unit tests and directly affected documentation match the
  approved backend tasks.
- Only completed backend checkboxes are ticked in `tasks.md`.
- The specs, proposal, design, frontend and acceptance-test source are unchanged.
- No local database, evidence logs, secrets or build output is included.

After reviewing the evidence and resolving scope issues, give Backend Engineer
this final handoff:

```text
Prepare the backend delivery PR for add-customer-details against main.

Check git status and the complete diff against origin/main first.
If unrelated walkthrough documentation or other changes are included,
stop and report the scope issue rather than discarding or hiding them.
Check for an existing PR for this branch before creating another.

Use the complete .github/pull_request_template.md unchanged in structure.
Use Refs #1, not Closes #1. Include one evidence row for every API
scenario, the exact commands and their actual output, and all limitations.

Save the draft body outside the repository and validate it with
scripts/check-pr-template.mjs. Require exit code 0 before submission.
Commit the reviewed delivery changes with the repository's required
Co-authored-by trailer. Push explicitly to the current feature branch
on origin and set that same-named branch as upstream, never origin/main.

Create one PR to main, then read it back to verify its body and file list.
Report its URL and check status. Do not merge, close the feature,
archive the change or start frontend work.
```

Substitute the actual feature number if it is not #1. A human reviews and
merges after required checks pass. Do not duplicate the PR or push directly
to protected `main`.

### Teaching notes and review questions

- Missing implementation is expected during TDD, not a reason to rewrite a
  scenario. Stop for unclear or conflicting requirements, not merely because
  the requested behavior is absent.
- Confirm that your Copilot interface can discover and load the new skill
  before delivery starts. If it cannot, check its skill-discovery support and
  the skill's location and frontmatter rather than assuming it was loaded.
- Explain one genuine red/green cycle and distinguish it from a compile/setup
  failure, a test that never ran and pre-existing coverage.

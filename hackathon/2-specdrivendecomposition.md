# Turn a feature into an OpenSpec change

## The challenge

Use OpenSpec to turn the feature **View customer details from the customer
list** into a change: a proposal, delta specs with testable scenarios, a
design and a task list. The change is the plan: coding agents later work from
its scenarios and tasks, so a vague scenario or a guessed requirement here
will show up again in the implementation.

Your deliverables are:

- the OpenSpec change `add-customer-details`, which passes strict validation
  and traces every feature acceptance criterion (`AC-*`) to requirements and
  `API-n` or `WEB-n` scenarios;
- a merged pull request that adds that change.

## Starting point

Your repository has a feature issue called **View customer details from the
customer list**, with confirmed requirements, out-of-scope items and AC-1 to
AC-3. Its number may differ between repositories, so read the live issue.

The repository already has:

- the living specs `customer-api` (HTTP API behaviour, scenario IDs `API-1`,
  `API-2`, ...) and `customer-web` (browser UI behaviour, `WEB-1`, `WEB-2`,
  ...) in `openspec/specs/`, describing what the app does today;
- `openspec/config.yaml`, the project context and rules that OpenSpec applies
  when it writes a change, including scenario IDs, `Delivers` lines and task
  groups;
- the `openspec-explore` and `openspec-propose` skills in `.agents/skills/`.

The skills run the OpenSpec CLI, so check that `openspec --version` prints
`2.1.1` and `openspec list --specs` shows both capabilities. If the CLI is
missing, install it with `npm install -g @fission-ai/openspec@2.1.1`, which
needs Node.js 22.20 or later. Read both skill definitions so that you know
what each one does and where it stops.

## What you need to achieve

### Understand the feature first

Use `openspec-explore` to investigate the feature, the living specs and the
code behind the customer list. Explore mode reads, asks questions and
sketches options, but does not implement anything. Work out which behaviour
belongs at the API boundary and which in the browser, what the living specs
already cover, and which failure cases the feature implies without spelling
them out. Settle anything the feature leaves open yourself, rather than
leaving the agent to decide.

### Propose the change

Use `openspec-propose` to create a change named `add-customer-details`. The
skill writes `openspec/changes/add-customer-details/` with a `proposal.md`
(what and why), delta specs in `specs/customer-api/` and `specs/customer-web/`
(the requirements and scenarios the change adds or modifies), a `design.md`
(how, written when the change needs one) and a `tasks.md` checklist. It only
plans: it stops once the files exist and does not touch application code.

### Review it critically

Treat the generated change as a first draft. Read every file against the
feature issue and `openspec/config.yaml`, and revise it with Copilot or by
hand until you would hand it to a coding agent.

### Validate and merge it

Run `openspec validate add-customer-details --strict` and fix everything it
reports. `openspec show add-customer-details` and `openspec list` show the
change as OpenSpec reads it.

Raise a pull request and merge it into `main`.

## Constraints

- Stay within the feature. Do not edit the feature issue; raise any conflict.
- Change only `openspec/changes/add-customer-details/`. Do not edit the living
  specs, `openspec/config.yaml` or the OpenSpec skills.
- Do not implement the change or write tests, and do not close the feature.

## Optional extensions

- Use `openspec-explore` on your finished change to find scenarios that a
  coding agent could misread, and tighten them.
- Compare your scenarios with baseline ones such as `API-2` and `WEB-3` for
  style and level of detail.

## How you know you are done

- `openspec/changes/add-customer-details/` is on `main`, with a proposal,
  delta specs for `customer-api` and `customer-web`, and a task list.
- `openspec validate add-customer-details --strict` passes on `main`.
- The pull request is merged into `main`.
- The feature issue is still open.

## Solution

This walkthrough creates the feature's plan, not its implementation. Run
terminal commands in PowerShell from the repository root, and paste the
labelled prompts into Copilot Chat.

### 1. Prepare a clean planning branch

Finish and merge the preceding workflow exercise first. Save any outstanding
work separately; do not include unrelated workflow or documentation changes
in the spec-only PR.

```powershell
cd C:\Projects\Philips\philips-copilot-hackathon
git status --short
```

Once the working tree is clean, create a branch from the latest remote `main`:

```powershell
git fetch origin
git switch -c spec/add-customer-details origin/main
node --version
openspec --version
openspec list --specs
```

Use your own clone path if different. Node must be 22.20 or later, OpenSpec
must report `2.1.1`, and the capabilities must include `customer-api` and
`customer-web`. If OpenSpec is missing, install it and rerun the checks:

```powershell
npm install -g @fission-ai/openspec@2.1.1
openspec config set telemetry.enabled false
```

### 2. Read the feature and planning rules

Find the live issue rather than assuming its number:

```powershell
gh issue list --state open --search '"View customer details from the customer list" in:title'
```

Then read it, substituting the returned number:

```powershell
$feature = 1 # Replace if your repository uses a different issue number.
gh issue view $feature
```

In this repository the feature is currently #1. Confirm this against the live
issue before continuing. Read:

- [The project rules](../openspec/config.yaml).
- [The API living spec](../openspec/specs/customer-api/spec.md).
- [The browser living spec](../openspec/specs/customer-web/spec.md).
- [The explore skill](../.agents/skills/openspec-explore/SKILL.md).
- [The propose skill](../.agents/skills/openspec-propose/SKILL.md).

The confirmed outcomes are selection of a customer's name to open a separate
page (AC-1), a freshly retrieved customer record containing first name, last
name and email (AC-2), and a top-left "Back to customers" button that works
even after direct navigation to the detail page (AC-3). Do not interpret the
100-user design scope as a requirement to add a user-limit mechanism.

### 3. Explore without writing code

Paste this into Copilot Chat, replacing `#1` if needed:

```text
Use openspec-explore to investigate feature #1, "View customer details
from the customer list".

Read the live issue, openspec/config.yaml, both living specs, and the
existing customer list, typed API client and backend endpoints.
Do not edit files or implement anything.

Explain which behavior belongs to customer-api and customer-web.
Map AC-1, AC-2 and AC-3 to the relevant boundaries. Identify existing
coverage and the next available API-n and WEB-n scenario IDs across
both openspec/specs and openspec/changes.

Discuss missing-customer, invalid-ID, loading and request-failure cases.
Separate confirmed requirements from decisions needing my agreement.
Do not invent additional fields, authentication or editing features.
```

Review the findings and answer any material questions. Agree the observable
behavior for relevant failure cases before proposing the change; do not
silently promote suggestions into confirmed business requirements.

### 4. Generate the planning artifacts

After agreeing the decisions, paste:

```text
Use openspec-propose to create add-customer-details for feature #1.
Use the live issue and the decisions we explicitly agreed during exploration.

Follow openspec/config.yaml. Create only planning artifacts under
openspec/changes/add-customer-details/: proposal.md, delta specs for
customer-api and customer-web, design.md where required, and tasks.md.

Trace every acceptance criterion with Delivers #1 AC-n lines after
the corresponding SHALL or MUST requirement sentence. Continue scenario
numbering from the highest existing ID for each prefix across specs
and changes; never reuse IDs.

Write concrete GIVEN/WHEN/THEN scenarios, including the agreed failure
and boundary cases. Use backend (customer-api) and frontend (customer-web)
task groups, in that order. Name the scenario IDs in each task and end
each group with its full test-suite task.

Do not implement code, write tests, modify living specs, edit the feature
issue, or start applying the change. Stop when the planning artifacts exist.
```

Replace both issue references in that prompt if the live issue is not #1.
If `add-customer-details` already exists, review and continue that change
instead of generating a second feature plan.

### 5. Review and refine the draft

Read every generated artifact and check:

- The proposal links the feature and names AC-1 through AC-3 and exclusions.
- Every criterion maps to an observable requirement and scenario; not every
  criterion needs scenarios in both capabilities.
- Each requirement has the correct `Delivers #<issue> AC-n` traceability.
- Scenario IDs are unique across existing specs and active changes.
- Scenarios use concrete customers and expected results, not vague phrases
  such as "works correctly".
- The UI retrieves the selected customer's own record on page opening,
  rather than treating copied list data as the detail record.
- Back navigation targets the customer list even when the detail page was
  opened directly; browser history alone is insufficient.
- Agreed failure cases are explicit, without adding unrelated features.
- Tasks reference scenarios and remain unchecked: this exercise plans
  implementation but does not perform it.

Ask Copilot to revise only the change directory if anything is missing.
Structural validation does not prove that the acceptance criteria are met.

### 6. Validate the change and its scope

```powershell
openspec validate add-customer-details --strict
openspec validate --all --strict
openspec show add-customer-details
openspec list
git status --short
git --no-pager diff --stat
```

Fix validation errors and rerun until both validation commands pass.
Use `git status` to check newly created files as well as tracked changes.
For this exercise, changes must be limited to
`openspec/changes/add-customer-details/`; do not include this solution
document in the spec-only PR.

### 7. Commit the plan and open a pull request

```powershell
git add openspec\changes\add-customer-details
git --no-pager diff --cached --stat
git commit -m "docs: propose customer details change" -m "Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
git push -u origin spec/add-customer-details
```

Prepare a PR description using
[the complete PR template](../.github/pull_request_template.md). Preserve its
headings, comments, checklist and order, and fill every section:

- Use `Refs #1` in Linked issue, substituting the actual feature number.
  Do not use `Closes`: implementation and verification are still pending.
- Record the real plan, deviations, files and rationale.
- Paste the validation commands and their actual output inside the respective
  fenced evidence blocks. Do not claim application tests or browser QA ran.
- State that application code and tests were intentionally not changed.
- Confirm each scope item only after checking it.

Save that completed description outside the repository, for example as
`pr-customer-details-body.md` in your temporary directory. Validate it before
creating the PR:

```powershell
$prBodyPath = Join-Path $env:TEMP 'pr-customer-details-body.md'
$env:PR_BODY = Get-Content -Raw $prBodyPath
node scripts\check-pr-template.mjs
```

Only after the checker exits successfully, run:

```powershell
gh pr create --base main --head spec/add-customer-details --title "docs: propose customer details change" --body-file $prBodyPath
```

Read the created PR back on GitHub and confirm its content and file list.
Wait for `build-and-test` and `pr-template-gate` to pass, obtain any required
review, and merge through the PR. Do not push directly to protected `main`.

### 8. Verify completion on main

After merging, from the clean planning branch:

```powershell
git fetch origin
git switch main
git merge origin/main
openspec validate add-customer-details --strict
openspec validate --all --strict
openspec show add-customer-details
gh issue view $feature --json number,title,state
```

If Git reports conflicts, resolve them before proceeding; do not reset away
local commits or force-push. Confirm that the artifacts are on `main`, both
validation commands pass, the PR is merged, and the feature issue remains
`OPEN`. Stop here: implementation belongs to the next exercise.

# Repurpose the hackathon for a half-day, client-focused event

## Goal

Repurpose the existing six-hour hackathon into a half-day event focused on the client's three priorities, front-loaded so every team covers them first:

1. **Static analysis with agentic workflows** – code duplication and dependency vulnerability triage.
2. **Spec-driven development** – feature → OpenSpec change (specs, design and tasks) → code.
3. **Test-driven development with MSTest.**

Keep the full-day material available as stretch work for teams that finish early.

## Agenda

### Exercise 0 – Set up your hackathon repository (10–15 min, everyone)

Participants create their own repository from the template, in the hackathon organisation, before the event; the facilitator emails them in advance. Rulesets and repository settings are not copied from a template, so in exercise 0 each participant must:

- Explore the repository and its issues.
- Run the supplied ruleset script (`scripts/set-branch-ruleset.sh` or `.ps1`) to require `build-and-test` and `pr-template-gate` on `main`.
- Install the `gh aw` CLI. No Copilot token secret is needed: agentic workflows use organisation-billed inference with `permissions: { contents: read, copilot-requests: write }`, which requires an organisation-owned repository.
- Install the OpenSpec CLI on Node.js 22.20 or later with `npm install -g @fission-ai/openspec@2.1.1`, opt out of telemetry with `openspec config set telemetry.enabled false`, and check that `openspec --version` prints `2.1.1` and `openspec list --specs` lists `customer-api` and `customer-web`.

### Core (about 3.5 hours, in this order)

| # | Exercise | Time | Outcome |
|---|---|---|---|
| 1 | **Run a static-analysis agentic workflow.** Install the GitHub Agentic Workflows CLI, add the sample Duplicate Code Detector from `githubnext/agentics` (adding `copilot-requests: write`, removing the PAT-only `assignees: copilot` and widening its scope from the latest commit's diff to all of `backend/src` and `frontend/src`), compile it, merge it into `main` and run it. Review the issue it opens against the duplication planted in the starter. | 20–25 min | A working workflow and a duplicate-code findings issue. |
| 2 | **Spec-driven: turn a feature into an OpenSpec change.** Use the `openspec-explore` and `openspec-propose` skills to turn the existing *View customer details from the customer list* feature into the `add-customer-details` change. Review it against the feature's acceptance criteria, run `openspec validate add-customer-details --strict`, then merge a spec-only PR that references the feature with `Refs #<feature>`. No task issues. | 60 min | A validated `add-customer-details` change merged into `main`, covering every feature AC with `API-n`/`WEB-n` scenarios. |
| 3 | **TDD with MSTest.** Write a `tdd` skill with plain Copilot from a short brief of required behaviours. Then deliver the change's backend (`customer-api`) task group, which adds `GET /customers/{id}`, using the supplied Backend Engineer, which follows the `tdd` skill: failing unit test per `API-n` scenario → passing test → PR with `Refs #<feature>`. | 75 min | A `tdd` skill and a merged backend PR with red/green evidence for every `API-n` scenario in the change. |
| 4 | **Write a vulnerability-triage agentic workflow.** Participants write their own workflow that runs `dotnet list package --vulnerable` and `npm audit`, then opens one issue with a prioritised table (package, CVE, severity, recommended fix). It must find the vulnerable package planted in the starter. | 55 min | A participant-written workflow and a prioritised triage issue. |

**Note:** exercise 4 is core, not stretch, so every team writes at least one workflow of its own rather than only installing a sample.

### Stretch (keeps the full-day length available)

- Deliver the frontend for customer details with the supplied Frontend Engineer: the change's `customer-web` task group, with each `WEB-n` scenario mapped to Vitest tests and checked in a browser.
- Verify and archive the completed feature with the QA Engineer, which uses `openspec-verify-change`, HTTP and browser checks, then `openspec-archive-change`; the archive PR closes the feature with `Closes #<feature>`.
- Reflect with Chronicle (current brief 12).
- Add further agentic workflows, e.g. Daily Test Improver or Daily Malicious Code Scan.

## Facilitator prep (one PR to the starter repository before the event)

1. **Fold the file-based setup from current briefs 3–5 into the template** (only files carry over to repositories created from a template; rulesets and secrets are set in exercise 0):
   - PR template and `pr-template-gate.yml` workflow.
   - OpenSpec: `openspec/config.yaml`, the baseline living specs `customer-api` and `customer-web`, and the generated OpenSpec skills in `.agents/skills/`.
   - Node.js 22.20 or later for the repository and CI (`node-version: 22`), so the OpenSpec CLI installs with npm.
   - Split Copilot instructions into conditional `.github/instructions/*.instructions.md` files.
2. **Migrate tests to plain MSTest:**
   - Convert the xUnit unit tests to MSTest.
   - Use plain MSTest acceptance tests named after their `API-n` scenario IDs, with no Gherkin, SpecFlow or Reqnroll.
   - Update the test conventions in the Copilot instructions, the README and CI to match.
   - Keep the bootstrapped feature issue source (`.github/bootstrap-issues/01-customer-details.md`) to requirements and acceptance criteria only; the OpenSpec change carries the design and test approach.
3. **Plant findings for the workflows:**
   - Duplicated code, e.g. validation logic repeated across endpoints.
   - A NuGet and/or npm package pinned to a version with a known vulnerability.
   - Confirm that both workflows detect them.
4. **Supply agents:**
   - **Backend Engineer:** delivers the backend of an approved OpenSpec change as one PR; it relies on the participant's `tdd` skill for how to test and implement, and writes unit tests, not acceptance tests.
   - **Frontend Engineer:** delivers the frontend of an approved OpenSpec change as one PR, with a Vitest test and a browser check for each `WEB-n` scenario.
   - **QA Engineer:** verifies a change's `API-n` scenarios over HTTP and `WEB-n` scenarios in a browser, then archives it as one PR.
5. **Prepare the feature:** check that the *View customer details* feature issue has approved acceptance criteria small enough for one OpenSpec change. Keep the reference change in `docs/facilitator-answer-key/` ready for teams whose change is not ready in time.
6. **Remove Genesis** so participants aren't unsure whether to use it: delete `.github/skills/genesis/` and the *Genesis authoring artefacts* section of `.github/copilot-instructions.md`.
7. **Test the template end to end:** create a repository from it and run exercise 0, confirming:
   - the bootstrap issue, labels and ruleset;
   - the `gh aw` CLI, and that a workflow with `copilot-requests: write` runs without a token secret;
   - the OpenSpec CLI installs on Node.js 22.20 or later, and `openspec list --specs` lists `customer-api` and `customer-web`;
   - GitHub Actions is enabled.
   - Participants have permission to merge PRs.
   - Prepare a fallback findings issue in case a workflow run is slow or misses the planted findings.
8. **Rewrite the briefs:**
   - Four new core briefs plus stretch briefs.
   - Retire the dropped ones.
   - Update the README challenge list.

## Dropped

| Current brief | Reason |
|---|---|
| 1 – Playwright demo | Not a client focus; QA verifies over HTTP now. |
| 2 – Ruleset | Reduced to a scripted step in exercise 0. |
| 3–5 – Templates, agent packages, instruction split | Templates and the instruction split moved into facilitator prep; the agent packages are replaced by OpenSpec. |
| 6 – Graphify | Not a client focus. |
| 7 – Build five agents and four skills | Too large; replaced by writing only the `tdd` skill. Genesis removed from the repository. |
| 8 – Decompose feature | Replaced by core exercise 2, which turns the feature into an OpenSpec change. |
| 9 – Cost-optimised backlog delivery | Not a client focus. |

## Decisions

- Plain MSTest; no Gherkin or Reqnroll.
- Do not enable Dependabot or CodeQL; the workflows must be self-contained.
- The TDD exercise is backend-only, because MSTest covers only the backend.
- Participants write the `tdd` skill with plain Copilot, not Genesis; the agents are supplied.
- Use OpenSpec's default `spec-driven` schema for spec-driven work. The feature issue is the only issue and an OpenSpec change is its plan; there are no task issues. CI does not run `openspec validate`; participants run it locally.
- The duplicate-code finding does not feed the spec-driven exercise: a refactor has no user-facing acceptance criteria to write.

## Risks

- **Workflow output varies.** Agentic workflow runs are non-deterministic and may miss the planted findings. Mitigation: verify both workflows during prep and keep a fallback findings issue ready.
- **Setup friction on the day.** Every participant must apply the ruleset and install the `gh aw` and OpenSpec CLIs in their own environment. Mitigation: test exercise 0 on a fresh repository from the template and give step-by-step instructions.
- **OpenSpec proposals vary.** Each team's generated change differs. Mitigation: a review checklist against the feature's acceptance criteria, `openspec validate --strict`, and the facilitator answer key.
- **The vulnerability workflow needs network access.** `dotnet list package --vulnerable` and `npm audit` must reach the NuGet and npm advisory feeds, so the workflow's network permissions must allow them.
- **Exercise 3 is the tightest slot.** Writing the skill and delivering the backend in 75 minutes is ambitious. Mitigation: a precise skill brief and a small backend task group.

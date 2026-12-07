# Copilot instructions for this repository

## Purpose and scope

This simple customer management application is the starter project and business
context for the repository's AI-assisted software development hackathon.
It is a learning environment, not a production platform.

Keep it small, readable and easy for hackathon participants to understand.
Prefer direct code and existing patterns over new layers, frameworks or speculative abstractions.
Add features, dependencies or production hardening only when the task needs them.
Simplicity does not excuse incorrect behaviour, data loss, unclear errors or missing tests.

For GitHub Copilot's agentic PR code reviews, use the [code-review skill](skills/code-review/SKILL.md).

## Stack and layout

- **Backend:** `backend/src/CustomerManagement.Api` is a .NET 10 Minimal API with
  Entity Framework Core 10, SQLite and Swashbuckle Swagger/OpenAPI.
  `Program.cs` contains startup and endpoints.
  `Models/` holds entities and DTOs, `Data/` the context and seed data, and
  `Migrations/` generated EF Core migrations.
- **Frontend:** `frontend/` uses Next.js 15 App Router, React 19 and strict
  TypeScript. Pages/layouts live in `src/app/`, UI components and their CSS
  modules in `src/components/`, and the typed backend client in `src/lib/api.ts`.
- **Tests:** `backend/tests/CustomerManagement.UnitTests` and
  `backend/tests/CustomerManagement.AcceptanceTests` use plain MSTest. During
  delivery, unit tests cover each `customer-api` scenario of the OpenSpec change
  being delivered. Acceptance tests are owned by automation testers, not written
  during delivery, and share the in-memory host fixture in `Support/`. There is
  no Gherkin, SpecFlow or Reqnroll.
  `frontend/tests/` uses Vitest, React Testing Library and jsdom.
- **Hackathon materials:** `hackathon/` holds participant challenge briefs,
  `.github/skills/` holds reusable procedures, and `transcripts/` contains
  exercise inputs. `openspec/` holds the OpenSpec config, living specs and
  changes, and `.agents/skills/` the generated OpenSpec skills (never hand-edit
  them). Read `README.md` for setup and repository guidance.

The current app lists and creates customers through `GET /customers` and
`POST /customers`. Authentication, search, update/delete and
`GET /customers/{id}` are not implemented; add them only when explicitly requested.

## Shared conventions

This file holds repository-wide instructions. Area-specific conventions live in
path-specific files under `.github/instructions/`, each loaded only when working
on paths matching its `applyTo` pattern. The broader backend/frontend smoke-test
rules apply alongside the matching source and test conventions.

| File in `.github/instructions/` | Applies to |
| --- | --- |
| `backend-api.instructions.md` | `backend/src/CustomerManagement.Api/**` |
| `backend-unit-tests.instructions.md` | `backend/tests/CustomerManagement.UnitTests/**` |
| `backend-acceptance-tests.instructions.md` | `backend/tests/CustomerManagement.AcceptanceTests/**` |
| `backend-smoke-test.instructions.md` | `backend/**` |
| `frontend-source.instructions.md` | `frontend/src/**` |
| `frontend-tests.instructions.md` | `frontend/tests/**` |
| `frontend-smoke-test.instructions.md` | `frontend/**` |

- Preserve C# nullable checks and TypeScript strictness. Reuse existing helpers
  and follow neighbouring naming and formatting; avoid unrelated formatting sweeps.
- Keep dependencies and lockfiles consistent. Do not commit secrets, local
  databases or build output. Regenerate compiled agentic workflow `*.lock.yml`
  files rather than hand-editing.
- Close any browser opened through the Playwright MCP server once the task is done.
- Update affected documentation when behaviour or setup changes. Administration,
  release and incident-simulation scripts are not app setup steps; use them only
  for an explicitly requested task.

## Setup, run and validation

Run from the repository root with .NET SDK 10 and Node.js compatible with
`frontend/package-lock.json`. CI uses Node 22; that line requires at least 22.20.0.

Initial setup, or when dependencies/tools need restoring:

```bash
dotnet tool restore
dotnet restore
npm ci --prefix frontend
```

Run the API and frontend in separate terminals:

```bash
dotnet run --project backend/src/CustomerManagement.Api
npm run dev --prefix frontend
```

The API runs at `http://localhost:5154` in Development, with Swagger at `/swagger`;
the frontend uses `http://localhost:3000`. See `README.md` for configuration details.

Full local equivalent of the build-and-test CI job after setup:

```bash
dotnet build --no-restore
dotnet test --no-build
node scripts/check-label-definitions.mjs
npm run lint --prefix frontend
npm test --prefix frontend
npm run build --prefix frontend
```

- Test behaviour changes, invalid input and boundaries. Start with targeted tests,
  then run applicable broader checks before submission. Report blocked or unrun checks.
- CI does not run OpenSpec. After changing `openspec/`, also run
  `openspec validate --all --strict` locally.
- Area-specific instructions contain focused commands and test conventions.
  Follow the matching smoke-test rule for live verification after development.
  Documentation-only changes do not require application smoke tests.

## Pull requests and checks

- Fill every section of `.github/pull_request_template.md` with the actual plan,
  deviations, evidence, file rationale and scope checklist.
- In the Linked issue section, use a closing keyword such as `Closes #12` when
  the PR completes an issue, or `Refs #12` when it contributes without closing
  it. If there is genuinely no linked issue, the entire section body must be
  exactly `N/A`; do not append an explanation to it.
- For a feature, the spec-only PR that adds the OpenSpec change and the backend
  and frontend implementation PRs use `Refs #<feature>`; the PR that archives the
  change uses `Closes #<feature>`. Bug and chore PRs use closing keywords.
- Put commands and actual output inside the respective fenced evidence blocks.
  Prose outside the blocks and `#`-prefixed example lines do not count. If no
  commands were run, put exactly `N/A` inside both blocks.
- Before creating or updating a PR, save its drafted body to a temporary file
  outside the repository and validate it:
  `PR_BODY="$(cat /path/to/pr-body.md)" node scripts/check-pr-template.mjs`.
  Substitute the actual file path and require exit code 0 before submitting.
- `.github/workflows/ci.yml` defines `build-and-test`: backend build/tests,
  required-label validation, frontend lint/tests/build.
  `.github/workflows/pr-template-gate.yml` defines `pr-template-gate`, which runs
  the same checker against the PR body and reruns when the body is edited.
- `scripts/set-branch-ruleset.ps1` and its Bash counterpart configure those two
  checks as required, targeting `main`, without automatic Copilot review.
  Participants apply the ruleset to their own repository in exercise 0
  (`hackathon/0-setupyourrepository.md`). Inspect GitHub when a task depends on
  live protection; the scripts are not proof of current settings. Do not run
  these admin-only scripts for ordinary app work.

## Issues and traceability

- Use the matching form in `.github/ISSUE_TEMPLATE/`: feature for business
  requirements, bug for incorrect behaviour, chore for maintenance, or incident
  for something broken now.
- When creating issues programmatically, explicitly apply exactly one matching
  `type: feature`, `type: bug`, `type: chore` or `type: incident` label. Form
  defaults are not applied by API calls. Do not set `status: *` labels unless
  requested; do not rely on the uncategorised-label safety net.
- Feature **acceptance criteria** describe implementation-independent business
  behaviour, preferably Given/When/Then, with stable `AC-1`, `AC-2`, ... IDs that
  are never renumbered or reused.
- An OpenSpec change in `openspec/changes/` is the plan for a feature: one change
  per feature, and no task issues. Follow `openspec/config.yaml`.
- Scenario titles start with a stable ID: `API-n` for `customer-api`, `WEB-n` for
  `customer-web`. Continue from the highest ID for that prefix across
  `openspec/specs` and `openspec/changes`; never renumber or reuse an ID. Each
  requirement a change adds has a `Delivers #<feature> AC-n` line.
- During delivery, MSTest unit tests cover the backend scenarios, named after
  their ID (`API2_...` with `[TestCategory("API-2")]`); Vitest tests
  (`it("WEB-1 ...")`) and browser QA cover the frontend scenarios. The change's
  scenarios are the only source of expected behaviour; never infer it from the
  implementation.
- After GitHub writes carrying metadata, read the issue or PR back and verify
  the intended content and labels before reporting success.

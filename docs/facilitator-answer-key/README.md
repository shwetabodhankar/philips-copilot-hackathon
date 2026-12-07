# Facilitator answer key: `add-customer-details`

This folder holds a complete reference OpenSpec change for the hackathon feature
"View customer details from the customer list" (feature issue AC-1 to AC-3).

## Who it is for

Facilitators only. Do not share it with participants or link to it from the
briefs. The briefs tell a stuck team to "ask your facilitator". Hand it over only
when a team cannot produce a valid change on its own and would otherwise miss the
later exercises. Prefer comparing the team's change with this one and pointing at
the gap over handing over the files.

## How to use it

From the root of the team's repository:

```bash
# Move any partial change of the same name aside first.
cp -r docs/facilitator-answer-key/add-customer-details openspec/changes/
OPENSPEC_TELEMETRY=0 npx -y @fission-ai/openspec@2.1.1 validate add-customer-details --strict
```

Then adjust the copy before the team commits it:

- Replace `#1` in every `Delivers #1 AC-n` line and in `proposal.md` and
  `tasks.md` with the number of the team's own feature issue. `#1` is the issue
  number in the reference repository.
- The scenario IDs continue from the starter baseline in `openspec/specs/`. If the
  team already has other changes or new baseline scenarios, renumber the copied
  IDs so they continue from the team's highest `API-n` and `WEB-n`, then validate
  again.

## What a good participant change looks like

Use this checklist when reviewing a team's own change; it does not need to match
the reference word for word.

- `proposal.md` references the feature issue, lists AC-1, AC-2 and AC-3 and states
  what is out of scope (other customer fields, more than 100 users, search, edit,
  delete and authentication).
- Every AC is covered by at least one added requirement, and every added
  requirement has a `Delivers #<feature issue> AC-n` line after its SHALL sentence.
- API behaviour is in `customer-api` with `API-n` scenarios; browser behaviour is
  in `customer-web` with `WEB-n` scenarios.
- Scenario IDs continue from the highest baseline ID for each prefix. No ID is
  renumbered or reused.
- Scenarios use concrete values (names, emails, IDs, status codes, exact messages)
  and include failure and boundary cases, such as an unknown ID and a non-integer
  ID returning 404, a failed request, and opening the detail page directly in a
  new tab.
- Scenarios describe behaviour at the boundary, not class names or implementation.
- `tasks.md` has group 1 for the backend (`customer-api`) and group 2 for the
  frontend (`customer-web`). Each task names the scenario IDs it implements, and
  each group ends with a task that runs that area's full test suite.
- `openspec validate <change> --strict` passes.

## Design expectations

These expectations come from the technical design section that the feature issue
used to include. A team's `design.md` may differ in detail, but its behaviour
should match.

- **Endpoint shape:** `GET /customers/{id}` takes an integer customer ID. It
  returns 200 with the same `id`, `firstName`, `lastName` and `email` fields as
  `GET /customers`.
- **Not-found behaviour:** an unknown ID returns 404 with a problem-style
  response, never a different customer or copied list data. A non-integer path
  segment does not match the integer route and also returns 404. Unexpected
  server failures stay server failures.
- **Data model:** no change. Reuse the existing customer entity and table; no
  migration.
- **UI route:** a dynamic App Router page at `/customers/[id]`. Each customer's
  name in the list links to it, using the existing ID so users never enter one.
  The email keeps its `mailto:` link and the list's loading, empty and error
  states are unchanged.
- **Fetch on entry:** the page calls a typed `getCustomer(id)` helper in
  `frontend/src/lib/api.ts` each time it opens, without relying on cache or list
  data.
- **Page states:** loading, the customer's first name, last name and email,
  a clear not-found state for 404 and an error state for other failures.
- **Back navigation:** a top-left "Back to customers" control is shown in every
  state. It is a link to `/` styled as a button, not a browser-history back, so it
  works the same after list navigation and after opening the URL directly.
- **Accessibility and security:** a page heading, a keyboard-accessible named
  control, loading and error messages exposed as status or alert content, and the
  route ID treated as untrusted (query only by the parsed integer). No
  authentication is added, consistent with the current app.
- **Tests:** plain MSTest unit tests for each `API-n` scenario, reusing the
  in-memory API host; Vitest and React Testing Library tests for each `WEB-n`
  scenario; and a browser check of the full list-to-detail-and-back journey.
- **Documentation:** the `README.md` endpoint list and the Swagger metadata include
  `GET /customers/{id}` with its 200 and 404 responses.
- **Delivery order:** the backend is independently deliverable and verifiable over
  HTTP, so it goes first; the frontend depends only on the API contract and its
  tests can stub responses.

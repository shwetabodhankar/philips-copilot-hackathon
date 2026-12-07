# Design

## Context

See [the proposal](proposal.md) for motivation and scope. The current backend
has list/create endpoints in `backend/src/CustomerManagement.Api/Program.cs`.
The existing customer entity already contains the ID and all three detail
fields; retrieval needs no schema change.

The browser has a client-rendered home page, a `CustomerList` component whose
names are plain text, and a typed client in `frontend/src/lib/api.ts` with
list/create helpers. There is no detail route. This change crosses the HTTP
and browser boundaries, so a design document is warranted.

The contracts are in the [API delta](specs/customer-api/spec.md) and
[browser delta](specs/customer-web/spec.md).

## Goals / Non-Goals

**Goals:**

- Extend the existing endpoint, App Router and client patterns directly.
- Make ID validation, missing records and transient failures distinguishable.
- Avoid stale data when opening or switching between customer pages.
- Deliver the API first and the UI second without breaking existing behavior.

**Non-Goals:**

- New service/repository layers, state-management libraries or dependencies.
- A new customer model, database migration or cache invalidation subsystem.
- Changing existing list/create response shapes or their error handling.

## Decisions

### 1. Add GET /customers/{id} to the existing Minimal API

Read a single matching entity through the existing context and return the
existing customer JSON shape. Validate the incoming single path segment as
ASCII decimal digits and parse it as a positive 32-bit integer before lookup.
Return 400 for invalid input, 404 for a valid but absent ID, and 200 for a match.
Document these outcomes in Swagger and update the API overview in the README
during backend delivery.

Use an unconstrained string route parameter with explicit validation rather
than an `{id:int}` constraint: a failed route constraint normally yields 404,
which would violate the agreed 400 contract for malformed IDs. Do not rely on
numeric conversion alone, which can accept forms outside the agreed digit-only
contract. The upper bound follows the existing integer customer identifier.

The alternative of filtering `GET /customers` in the browser would fetch
unnecessary records and would not provide an individual-record API contract.
Do not introduce a new API response DTO or database migration for existing fields.

### 2. Add a dedicated App Router detail page

Use `frontend/src/app/customers/[id]/page.tsx`, with client-side detail loading
consistent with the existing home page. Replace only the name's plain-text
wrapper in `CustomerList` with a Next.js navigation link; keep the email's
`mailto:` behavior.

Read the route ID and request that record when the page opens or the ID changes.
Do not pass the customer's details through navigation state or use the list
record as the detail result. Explicitly bypass fetch caching for the new detail
request. Data retrieval must happen on opening, not merely during route prefetch.

A modal or list expansion was rejected because AC-1 requires a separate page.
Server-side data loading is possible, but matching the current client-side
pattern keeps loading/error state and client tests small and direct.

### 3. Extend the typed client without changing list/create helpers

Add a single-customer helper using the existing base URL and `Customer` type.
Preserve HTTP status in a narrowly typed error for this helper, so the detail
page can distinguish 400 and 404 from other failed requests without parsing
message strings. Reuse an existing helper only if it preserves that distinction;
do not refactor unrelated list/create handling.

The page maps 400 to "Invalid customer ID", 404 to "Customer not found", and
network/5xx failures to the agreed generic alert. Other unexpected non-success
responses also surface as load failures rather than silently displaying an
empty or fabricated record. Local ID validation can avoid requests for obvious
invalid inputs, but the API independently enforces its complete ID contract.

### 4. Keep detail states explicit and navigation independent of history

Keep the top-left "Back to customers" control outside the conditional detail
content, pointing explicitly to `/`. It can be a navigation link styled as a
button, with the exact visible label from AC-3. Do not call browser history back:
direct visits can have no prior list entry or can originate outside the app.

Use mutually exclusive loading, success, missing, invalid and failure states.
The loading message is "Loading customer..."; the generic failure alert is
"Could not load customer details. Please try again later." A pending or failed
request must not leave the previous customer's details visible.

Cancel or ignore outdated requests when the route changes or the page unmounts
so a slow previous response cannot overwrite the selected customer's state.
Cancellation caused by navigation is not a user-visible request failure.
Do not add retry buttons, automatic retries or polling.

### 5. Deliver and verify by boundary

Backend delivery writes test-first MSTest unit tests for API-9 through API-13,
using the existing in-memory host pattern. Seed or update test data through the
fixture/database; do not add a production update endpoint to set up freshness
or missing-record scenarios. Acceptance tests remain tester-owned.

Frontend delivery writes Vitest tests for WEB-7 through WEB-16 and verifies each
scenario in a real browser against the backend. Mock delayed, failed and changed
responses in focused tests; a previously rendered list must not satisfy the
fresh-detail checks.

| Acceptance criterion | Planned scenario coverage |
| --- | --- |
| AC-1 | WEB-7 |
| AC-2 | API-9 through API-13; WEB-8 through WEB-13 |
| AC-3 | WEB-14 through WEB-16 |

Preserve the existing list/create tests and run the matching smoke-test skill
after each area's implementation. Each boundary ends with its full test suites.

## Risks / Trade-offs

- Route constraints or framework binding could hide invalid IDs behind 404 ->
  validate the string segment explicitly and test malformed and range inputs.
- App Router or HTTP caching could retain old details -> fetch on opening with
  caching disabled and verify changed stored data appears on reopening.
- A slow request for a previous customer could overwrite the current page ->
  reset state on ID change and cancel or ignore outdated responses.
- Missing and failed requests could be confused -> classify HTTP status before
  displaying errors and test 404, 400, 500 and network failure separately.
- A maximum of 100 users is a design scope, not an authorization requirement ->
  add no login or user-limit subsystem.

## Migration Plan

1. Merge the reviewed planning-only PR with `Refs #1`.
2. Deliver the backend task group in one PR, also using `Refs #1`.
3. After the API is available, deliver the frontend task group in a separate PR
   using `Refs #1`.
4. Verify the complete feature, then archive through a separate PR; only that
   archival PR closes #1.

No database migration or backfill is required. Roll back the frontend first if
necessary; the additive backend endpoint can remain without changing the
existing list/create clients. Revert the backend independently only after the
detail UI is no longer relying on it.

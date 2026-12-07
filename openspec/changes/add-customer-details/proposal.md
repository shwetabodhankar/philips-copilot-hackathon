# Proposal

## Why

Staff can find customers in the list but cannot open their records to confirm
their details. Feature [#1](https://github.com/shwetabodhankar/philips-copilot-hackathon/issues/1)
adds a separate customer page so staff can view the selected customer's current
first name, last name and email without entering an ID.

## What Changes

- Deliver AC-1: selecting a customer's name opens that customer's detail page.
- Deliver AC-2: retrieve the selected customer's own stored record when the
  detail page opens, rather than reusing copied list data.
- Deliver AC-3: show a top-left "Back to customers" control returning to the
  list, including after direct navigation to a detail URL.
- Add individual-customer retrieval with distinct outcomes for a missing
  customer (404) and an invalid ID (400).
- Show loading, not-found, invalid-ID and request-failure states without
  displaying another customer's details; retain back navigation in every state.

The missing-customer and invalid-ID contracts were explicitly agreed during
exploration/proposal preparation. The proposed loading and generic failure
messages were accepted during proposal preparation; they are delivery decisions,
not additional acceptance criteria added to the feature issue.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `customer-api`: add retrieval of one customer by ID, including successful,
  missing-customer and invalid-ID responses.
- `customer-web`: add name-based detail navigation, current-record display,
  detail-page states and reliable navigation back to the list.

## Impact

- Backend: extend the existing Minimal API endpoints and Swagger metadata;
  read the existing customer entity through the existing database context.
- Frontend: extend the customer list, typed API client and App Router pages.
- Tests during later delivery: MSTest unit tests for new API scenarios, and
  Vitest plus real-browser verification for new browser scenarios.
- No new dependencies, database columns, migrations or changes to list/create
  behavior are expected.
- Deliver in a backend PR followed by a frontend PR. Both reference #1 without
  closing it; verification and archival happen separately.

## Out of Scope

- Implementation or test code in this planning change.
- Additional customer fields, authentication, user-group restrictions,
  search, editing or deletion features.
- A rollout designed for more than 100 users or a mechanism enforcing a
  100-user limit.
- Retry buttons, automatic retries, live polling and persistence of list
  scroll/filter state.
- Editing the feature issue or living specs, or closing the feature.

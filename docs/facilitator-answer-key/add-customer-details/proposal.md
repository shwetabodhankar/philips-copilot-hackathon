# Proposal: View customer details from the customer list

## Why

Staff can find a customer in the list but cannot open that customer's own record, so they turn to other systems or colleagues to confirm who they are talking to. Feature issue #1, "View customer details from the customer list", asks for a separate detail page reached from the list.

## What Changes

- Add `GET /customers/{id}` to the API. It returns one customer's stored record, or 404 when no customer has that ID.
- Make each customer's name in the list a link to that customer's detail page.
- Add a customer detail page at `/customers/{id}`. It fetches the customer when it opens and shows their first name, last name and email address. It has a "Back to customers" control at the top left that always returns to the list.

This change delivers feature issue #1 AC-1, AC-2 and AC-3.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `customer-api`: adds getting one customer by ID, including the not-found cases.
- `customer-web`: adds the customer detail page, the link to it from the list and the way back to the list.

## Out of Scope

- Customer fields other than first name, last name and email address. The feature defers them until another field is agreed.
- Designing for more than 100 users.
- Searching, editing or deleting customers, and authentication. None exist in the app today.
- Changes to the existing list and add-customer behaviour in the living specs.

## Impact

- Backend: one new endpoint and its Swagger metadata in `backend/src/CustomerManagement.Api/Program.cs`, with MSTest unit tests. No new model, no database change and no migration.
- Frontend: a new typed client function in `frontend/src/lib/api.ts`, a link in `frontend/src/components/CustomerList.tsx`, and a new page in `frontend/src/app/customers/[id]/`, with Vitest tests.
- Documentation: the `README.md` endpoint list and the Swagger API description gain `GET /customers/{id}`.
- No new dependencies.

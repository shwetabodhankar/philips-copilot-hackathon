# Design

## Context

See `proposal.md` for why. The API is a .NET Minimal API in `backend/src/CustomerManagement.Api/Program.cs` with EF Core and SQLite, and it already serialises customers as `id`, `firstName`, `lastName` and `email` from `GET /customers`. The frontend is a Next.js App Router app: `src/app/page.tsx` loads the list through the typed client in `src/lib/api.ts` and renders it with `src/components/CustomerList.tsx`. The scenarios to deliver are in this change's `specs/customer-api/spec.md` and `specs/customer-web/spec.md`.

## Goals / Non-Goals

**Goals:**
- Extend the existing Minimal API, App Router and typed API client patterns without new layers or dependencies.
- Let the backend be delivered and verified over HTTP first; the frontend depends only on the API contract, so its tests can stub responses.

**Non-Goals:**
- No new customer fields, database change or migration. The existing `Customer` entity and `Customers` table are reused.
- No authentication or authorisation; the app has none today.

## Decisions

### API: `GET /customers/{id:int}` in `Program.cs`

- Map the endpoint next to the existing ones and look the customer up asynchronously through the injected `AppDbContext`, for example with `FindAsync(id)`.
- Return `Results.Ok(customer)` when found, so the body matches the list representation exactly.
- Return a problem response with status 404 when no customer has that ID, for example `Results.Problem(statusCode: 404, title: "Customer not found.")`. Never return a different customer or a placeholder.
- Use the `:int` route constraint. A non-integer segment such as `abc` then matches no route and returns 404 without reaching the handler, and the handler only ever queries by a parsed integer.
- Let unexpected server failures stay server failures; do not turn them into 404 or 200.
- Follow the existing metadata style: `.WithName("GetCustomerById")`, `.WithTags("Customers")`, `.WithSummary()`, `.WithDescription()`, `.Produces<Customer>(StatusCodes.Status200OK)` and `.ProducesProblem(StatusCodes.Status404NotFound)`. Update the "Current capabilities" list in the Swagger description.
- Alternative considered: `Results.NotFound()` with an empty body. Rejected because the repository's API conventions use problem-style error responses.

### API client: `getCustomer(id)` in `src/lib/api.ts`

- Fetch `${API_URL}/customers/${id}` with `cache: "no-store"`, so every page visit gets the current server record rather than list data or a cached copy.
- Return `null` on 404 so the page can show its not-found state, and throw `Failed to load customer (HTTP <status>).` for any other failure, matching the existing `getCustomers` message style.
- Alternative considered: a custom error class for not-found. Rejected as more code than a `null` return for the same result.

### List link: `CustomerList.tsx`

- Wrap the customer's name in a Next.js `Link` to `/customers/${customer.id}`. The ID comes from the clicked record, so the user never types it.
- Keep the email's existing `mailto:` link and the list's loading, empty and error behaviour unchanged.

### Detail page: `src/app/customers/[id]/page.tsx`

- A client component (`"use client"`), following `src/app/page.tsx`. Read the route ID with `useParams()` from `next/navigation`, call `getCustomer` in an effect when the page opens, and keep loading, loaded, not-found and error states.
- Show a loading message until the response arrives, then a heading with the customer's name and labelled first name, last name and email values. Use "Customer not found." for 404 and an alert for other failures.
- Render the top-left "Back to customers" control in every state, as a Next.js `Link` to `/` styled like a button. It does not use browser history, so it behaves the same after list navigation and after opening the URL directly.
- Use a scoped CSS module (`page.module.css`) next to the page, following the existing CSS modules.
- Accessibility: a page heading, a keyboard-reachable link with a clear name, and loading and error messages exposed as status or alert content.
- Tests mock `next/navigation` (`useParams`) and stub `fetch`, in the style of the existing Vitest tests.

### Tests and documentation

- Backend: MSTest unit tests in `CustomerManagement.UnitTests` named after the scenario, for example `API9_...` with `[TestCategory("API-9")]`, reusing the in-memory `CustomerApiFactory`.
- Frontend: Vitest tests named after the scenario, for example `it("WEB-7 ...")`, plus a browser check of the list-to-detail-and-back journey.
- Update the `README.md` capability and endpoint lists to include `GET /customers/{id}`.

## Risks / Trade-offs

- [The detail page and the list could drift from the API's JSON shape] → The detail endpoint returns the same entity as the list, and both use the shared `Customer` type in `api.ts`.
- [A cached response could show stale details] → `cache: "no-store"` and fetching on every page entry.
- [The page has no authorisation] → Accepted: the app has none and the feature exposes only the three fields already shown in the list. The feature is sized for at most 100 users, which needs no extra scaling.

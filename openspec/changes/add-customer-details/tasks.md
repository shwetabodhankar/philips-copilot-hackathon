# Tasks

Planning only: all implementation tasks remain unchecked. Deliver group 1 in
one backend PR and group 2 in a separate frontend PR after the backend is
available. Both PRs use `Refs #1` and leave the feature open.

## 1. Backend (customer-api)

- [ ] 1.1 Implement API-9 test-first: add a failing MSTest unit test using the existing in-memory host to distinguish two customers and retrieve the requested customer's updated stored email, then add `GET /customers/{id}` using the existing entity/context and verify the test passes. Name it `API9_...` with `[TestCategory("API-9")]`; record red/green evidence.
- [ ] 1.2 Implement API-10 and API-11 test-first: add `API10_...` and `API11_...` unit tests with matching categories for an absent customer and valid IDs 1/2147483647 in an empty database, verify failure first, and make each return 404 without a customer record; verify both tests pass.
- [ ] 1.3 Implement API-12 and API-13 test-first: add scenario-named/category-tagged unit cases for abc, 1.5, 0, -1 and 2147483648, then validate the string ID as ASCII decimal digits in the accepted range; verify every case returns 400 with no record and API-9 through API-11 remain green.
- [ ] 1.4 Document API-9 through API-13 in endpoint Swagger metadata and the README API overview, removing the statements that individual retrieval is unimplemented; verify Swagger describes the GET endpoint's 200, 400 and 404 outcomes and that list/create behavior is unchanged.
- [ ] 1.5 Run the backend's full unit and acceptance suites (`dotnet test backend\tests\CustomerManagement.UnitTests` and `dotnet test backend\tests\CustomerManagement.AcceptanceTests`) and complete the `backend-smoke-test` skill, including live verification of API-9 through API-13 and existing list/create behavior; record actual results and do not author acceptance tests during delivery.

## 2. Frontend (customer-web)

- [ ] 2.1 Support WEB-8 through WEB-13 in the existing typed API client: add focused Vitest cases and a single-customer helper that bypasses caching and preserves 400/404 status separately from request failures; verify the new client cases and existing list/create client tests pass.
- [ ] 2.2 Implement WEB-7 with a focused customer-list Vitest test and name links to `/customers/{id}`; verify Grace's name targets customer 2 and existing email `mailto:` links still work.
- [ ] 2.3 Implement WEB-8 and WEB-9 with the new detail route and focused Vitest tests named with their scenario IDs; verify fresh data is retrieved on first opening and reopening, and that direct navigation works without a loaded list.
- [ ] 2.4 Implement WEB-10 through WEB-13 with scenario-labelled Vitest cases for missing customers, invalid IDs/400 responses, delayed responses, HTTP 500 and network failure; verify exact messages, ending loading states and absence of stale or unrelated customer details, including after route changes.
- [ ] 2.5 Implement WEB-14 through WEB-16 with scenario-labelled Vitest cases for the top-left "Back to customers" control; verify navigation targets `/` after list navigation, direct entry and every loading/error state rather than relying on browser history.
- [ ] 2.6 Update the README browser guidance for WEB-7 through WEB-16, documenting how to open customer details, return to the list and recognize failure states; verify the documented steps against the running UI.
- [ ] 2.7 Run the frontend's full checks (`npm run lint --prefix frontend`, `npm test --prefix frontend`, `npm run build --prefix frontend`) and complete the `frontend-smoke-test` skill against the running backend; verify every scenario WEB-7 through WEB-16 in a real browser, including all listed failure variants, preserve list/create behavior, record evidence, and close the test browser when done.

## Workflow follow-up

- Review and merge both implementation PRs without closing #1.
- Verify the completed change against every API and browser scenario.
- Archive only after verification, in a separate PR using `Closes #1`.

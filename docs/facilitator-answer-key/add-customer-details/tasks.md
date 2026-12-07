## 1. Backend: customer-api (one pull request, Refs #1)

- [ ] 1.1 Following the repository's `tdd` skill, add an MSTest unit test in `backend/tests/CustomerManagement.UnitTests` for API-9, for example `API9_GetCustomerById_WithExistingId_Returns200WithThatCustomer` with `[TestCategory("API-9")]`, then add `GET /customers/{id:int}` to `backend/src/CustomerManagement.Api/Program.cs` returning the customer with 200. Verify: `dotnet test --filter "TestCategory=API-9"` fails before the endpoint exists (red) and passes after (green).
- [ ] 1.2 Add an `API10_...` test with `[TestCategory("API-10")]`, then make the endpoint return a 404 problem response when no customer has that ID. Verify: `dotnet test --filter "TestCategory=API-10"` fails on the missing problem-details body (red) and passes after (green).
- [ ] 1.3 Add an `API11_...` test with `[TestCategory("API-11")]` for `GET /customers/abc`. The API already returns 404 for a non-numeric ID, so record this test as pre-existing coverage rather than a red step. Verify: `dotnet test --filter "TestCategory=API-11"` passes.
- [ ] 1.4 Add the endpoint's Swagger metadata (name, tags, summary, description, 200 and 404 responses), add it to the Swagger API description and the `README.md` endpoint list (API-9, API-10). Verify: `/swagger/v1/swagger.json` lists `GET /customers/{id}` with 200 and 404 responses.
- [ ] 1.5 Run the full backend test suite. Verify: `dotnet build --no-restore` and `dotnet test --no-build` pass with no failures.

## 2. Frontend: customer-web (one pull request, Refs #1)

- [ ] 2.1 Add `getCustomer(id)` to `frontend/src/lib/api.ts`: fetch `GET /customers/{id}` without caching, return `null` on 404 and throw "Failed to load customer (HTTP <status>)." on other failures (WEB-8, WEB-9, WEB-10). Verify: Vitest tests in `frontend/tests/api.test.ts` named `it("WEB-8 ...")`, `it("WEB-9 ...")` and `it("WEB-10 ...")` pass.
- [ ] 2.2 Make each customer name in `frontend/src/components/CustomerList.tsx` a link to `/customers/{id}`, keeping the email `mailto:` link (WEB-7). Verify: a Vitest test named `it("WEB-7 ...")` passes.
- [ ] 2.3 Add the detail page `frontend/src/app/customers/[id]/page.tsx` with a CSS module: loading, customer details, "Customer not found." and error states, and a top-left "Back to customers" link to `/` in every state (WEB-8, WEB-9, WEB-10, WEB-11, WEB-12). Verify: Vitest tests named `it("WEB-8 ...")` to `it("WEB-12 ...")` pass with `useParams` and `fetch` mocked.
- [ ] 2.4 Check the journey in a real browser against the running API with the `frontend-smoke-test` skill: select a name in the list, see the details, select "Back to customers"; open `/customers/2` directly in a new tab and go back; open `/customers/99` (WEB-7 to WEB-12). Verify: each step behaves as its scenario describes.
- [ ] 2.5 Run the full frontend checks. Verify: `npm run lint --prefix frontend`, `npm test --prefix frontend` and `npm run build --prefix frontend` all pass.

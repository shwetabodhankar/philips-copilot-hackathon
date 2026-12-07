---
applyTo: "backend/tests/CustomerManagement.UnitTests/**"
---

# Backend unit-test conventions

- Use MSTest, one `[TestClass]` file per endpoint or behaviour. Follow names such as
  `PostCustomers_WithValidRequest_CreatesCustomerAndReturnsId`.
  Use `[TestMethod]` for individual cases and add `[DataRow]` for input variants.
  Use MSTest assertions (`Assert`, `CollectionAssert`); MSTest's bundled analyzers
  run during the build.
- Follow Arrange/Act/Assert with async `Task` tests for async operations.
  Assert observable results: status, response values, ordering and stored data,
  not merely that a request completed.
- This project includes HTTP-level tests. Reuse its `CustomerApiFactory`, defined
  in `AddCustomerTests.cs`, rather than replacing the real API with mocks or
  creating another host fixture for each endpoint.
- Create and dispose a factory per test (`await using`). Its Development host
  uses isolated in-memory SQLite and migrations. Keep seeding disabled unless
  the test explicitly uses `seedData: true`; never use the learner's database.
- When delivering an OpenSpec change's `customer-api` task group, cover each
  `API-n` scenario with one or more tests whose names start with the scenario
  ID without the hyphen, for example
  `API2_CreateCustomer_WithValidDetails_Returns201WithSubmittedDetailsAndGeneratedId`,
  and tag them with `[TestCategory("API-2")]`.
- For changed behaviour, record an intended behavioural failure before production
  implementation and a pass afterwards. Compilation failures, inconclusive tests
  and environment errors are not valid red evidence. If an approved test already
  passes, record pre-existing coverage rather than breaking it.
- For direct data-behaviour tests, follow `SeedDataTests.cs` with isolated SQLite.
  Dispose owned connections and contexts; do not share mutable data across tests.
- Cover invalid inputs and exact boundaries as well as successful requests.
  Keep seed tests checking repeat runs, case-insensitive email matching and
  preservation of existing records. Use deterministic data, not sleeps or
  assumptions about test execution order.

## References and checks

Examples live in `backend/tests/CustomerManagement.UnitTests/AddCustomerTests.cs`,
`GetCustomersTests.cs` and `SeedDataTests.cs`.
From the repository root, run:
`dotnet test backend/tests/CustomerManagement.UnitTests`.
For a focused run, append `--filter FullyQualifiedName~AddCustomerTests`, or
`--filter "TestCategory=API-2"` for one scenario.
The existing backend smoke-test rule also applies.

---
applyTo: "backend/tests/CustomerManagement.AcceptanceTests/**"
---

# Backend acceptance-test conventions

Automation testers own these tests. They are not written during feature
delivery, which covers each `API-n` scenario with unit tests.

- Carry approved `customer-api` scenarios from the living spec
  (`openspec/specs/customer-api/spec.md`) or an approved OpenSpec change into
  plain MSTest tests, preserving their Given/When/Then wording, example values
  and expected outcomes. Put the approved wording in `[Description]` and mark
  the steps with `// Given`, `// When` and `// Then` comments. Do not translate
  UI-level feature AC or `customer-web` scenarios into API expectations during
  testing. No Gherkin, SpecFlow or Reqnroll.
- Use one `[TestClass]` per endpoint or behaviour, for example
  `GetCustomerByIdAcceptanceTests.cs`. Start each test name with its scenario
  ID without the hyphen, for example
  `API2_CreateCustomer_WithValidDetails_Returns201WithSubmittedDetailsAndGeneratedId`,
  and tag it with `[TestCategory("API-2")]`. Scenario IDs are unique across the
  repository, so tests carry no task, feature or AC references.
- Keep tests API-consumer-focused and independent. Use small explicit examples;
  do not assert on EF implementation details. Include the approved failure
  outcomes as well as the happy path. Missing contract decisions need
  clarification, not guessed status codes or fields.
- Await HTTP operations and use MSTest assertions. Extract a private helper in
  the test class only when several tests repeat the same arrangement.
- Assert every Then/And outcome. One scenario may map to multiple tests;
  report the complete mapping. A passing status assertion alone does not
  prove required response fields or other outcomes.
- Create and dispose a `Support/CustomerApiFactory` and its client per test
  (`await using`/`using`); do not share state through static fields or across
  tests. Preserve the factory's Development hosting, isolated in-memory SQLite
  and seeding disabled; never depend on a running API or the learner's SQLite file.

## References and checks

Follow `backend/tests/CustomerManagement.AcceptanceTests/CreateCustomerAcceptanceTests.cs`.
From the repository root, run:
`dotnet test backend/tests/CustomerManagement.AcceptanceTests`.
Run one scenario with `--filter "TestCategory=API-2"`. The existing backend
smoke-test rule also applies.

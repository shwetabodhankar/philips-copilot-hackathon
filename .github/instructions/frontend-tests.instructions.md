---
applyTo: "frontend/tests/**"
---

# Frontend test conventions

- Use Vitest and React Testing Library: `*.test.tsx` for components and
  `*.test.ts` for non-UI code. The existing `frontend/vitest.config.ts` selects
  these files, provides jsdom and loads jest-dom matchers from `tests/setup.ts`.
- Group tests with `describe` and give `it` cases behaviour-focused names.
  Import application code through `@/`; use typed fixtures from `@/lib/api`.
- Derive feature tests from the approved `WEB-n` scenarios in the OpenSpec
  change's `specs/customer-web/spec.md`, not copied feature AC or behaviour
  inferred from the implementation. Start each test name with its scenario ID,
  for example `it("WEB-1 shows existing customers", ...)`. Never renumber
  scenario IDs in tests.
- Translate the approved Given/When/Then into test setup, actions and assertions
  without changing its examples or outcomes. Cover the complete outcome across
  the mapped tests. Keep Vitest/React Testing Library; do not add a Gherkin runner.
  Isolated component tests do not replace real-browser checks or verification
  of the whole change, and passing them is not a feature-AC verdict.
- Exercise components through labelled inputs, accessible roles and visible text.
  Prefer `userEvent.setup()` and awaited user interactions; use `fireEvent` for
  targeted events or boundary cases that need lower-level control.
- Use `findBy*` or `waitFor` for asynchronous results, not arbitrary delays.
  Assert visible outcomes, callbacks and relevant request payloads rather than
  internal hook state or CSS implementation details.
- Stub HTTP with Vitest's `vi.stubGlobal("fetch", ...)`, as existing tests do.
  Supply the response fields each case exercises (`ok`, `status`, `json`);
  do not require a running backend for these tests.
- Restore spies/mocks and any stubbed globals after each test with the appropriate
  Vitest cleanup APIs. Keep fixtures and test state independent.
- Cover successful interactions, empty/loading states, invalid input and API
  failures as relevant. Test HTTP parsing/error messages in `api.test.ts` and
  the resulting user-visible behaviour in component tests.

## References and checks

Follow `frontend/tests/AddCustomerForm.test.tsx`, `frontend/tests/CustomerList.test.tsx`
and `frontend/tests/api.test.ts`.
From the repository root, run `npm test --prefix frontend`; target a file with
`npm test --prefix frontend -- tests/AddCustomerForm.test.tsx`.
The existing frontend smoke-test rule applies in addition to these isolated tests.

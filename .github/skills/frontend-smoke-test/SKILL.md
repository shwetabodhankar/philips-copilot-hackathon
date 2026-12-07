---
name: frontend-smoke-test
description: Use this skill at the end of any frontend development work in this repo to smoke test the customer management UI before declaring the work done - run lint, the Vitest suite, and a production build, then drive the app in a real browser via the Playwright MCP tools against the running backend to confirm the customer list renders, adding a customer round-trips through the API, and invalid input is handled without a crash. Trigger even if the user never says "smoke test" or "QA" - e.g. after changing src/app/, src/components/, src/lib/api.ts, or any frontend styling/behavior. Does not cover backend API testing or writing new unit tests themselves.
---

# Frontend smoke test

Encapsulates the end-of-development smoke-test process for
`frontend/`: automated regression first, then a live browser check
driven by the Playwright MCP tools against a running backend. Run
every step; report pass/fail for each rather than stopping at the
first issue, unless a step blocks all later ones (e.g. the app fails
to build or start).

## 1. Automated regression

```
npm run lint --prefix frontend
npm test --prefix frontend
npm run build --prefix frontend
```

All three must pass. A failure here means the code is not ready for a
live check — fix it before moving on.

## 2. Live browser smoke test

Start both apps in the background (neither exits on its own):

```
dotnet run --project backend/src/CustomerManagement.Api
npm run dev --prefix frontend
```

Wait for the backend to report `http://localhost:5154` and the
frontend to report `http://localhost:3000`, then use the
`playwright-browser_*` tools (not a shell script) to drive real
interactions:

| Check | How | Expected |
|---|---|---|
| Page loads, list renders | `playwright-browser_navigate` to `http://localhost:3000`, then `playwright-browser_snapshot` | Seeded customers visible in `CustomerList`; no crash |
| No console errors on load | `playwright-browser_console_messages` (level: error) | Empty, or no unexpected errors |
| Add customer round-trips | `playwright-browser_fill_form` on the `AddCustomerForm` fields with a unique name/email, then `playwright-browser_click` submit, then `playwright-browser_snapshot` | New customer appears in the list without a manual page refresh |
| Invalid input handled | Submit the form with an invalid/missing email, then `playwright-browser_snapshot` and `playwright-browser_console_messages` | A visible validation/error message is shown; no unhandled exception in the console |

Stop both processes once all checks have run.

## 3. Report

Summarize pass/fail for lint, tests, build, and each of the four
browser checks in the final response to the user. If anything failed,
say so explicitly and do not describe the frontend work as done.

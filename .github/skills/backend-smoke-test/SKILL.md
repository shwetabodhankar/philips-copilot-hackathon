---
name: backend-smoke-test
description: Use this skill at the end of any backend development work in this repo to smoke test the CustomerManagement API before declaring the work done - run the backend unit and acceptance test suites, then start the API and hit its live endpoints with curl to confirm status codes, validation error handling, and Swagger metadata. Trigger even if the user never says "smoke test" or "QA" - e.g. after finishing or modifying an endpoint in Program.cs, changing Models/, adding an EF Core migration, editing Data/SeedData.cs, or fixing a backend bug. Does not cover frontend testing, deployment, or writing new unit/acceptance tests themselves.
---

# Backend smoke test

Encapsulates the end-of-development smoke-test process for
`backend/src/CustomerManagement.Api`: automated regression first,
then a live check against a running instance. Run every step; report
pass/fail for each rather than stopping at the first issue, unless a
step blocks all later ones (e.g. the API fails to start).

## 1. Automated regression

```
dotnet test backend/tests/CustomerManagement.UnitTests
dotnet test backend/tests/CustomerManagement.AcceptanceTests
```

Both must pass. A failure here means the code is not ready for a live
check — fix it before moving on.

## 2. Live smoke test

Start the API in the background (it does not exit on its own):

```
dotnet run --project backend/src/CustomerManagement.Api
```

Wait for it to report it is listening on `http://localhost:5154`, then
run each check and record the actual status code/body against the
expected one:

| Check | Command | Expected |
|---|---|---|
| List customers | `curl -s -o /dev/null -w "%{http_code}\n" http://localhost:5154/customers` | `200` |
| Add valid customer | `curl -s -o /dev/null -w "%{http_code}\n" -X POST http://localhost:5154/customers -H "Content-Type: application/json" -d '{"firstName":"Smoke","lastName":"Test","email":"smoke-test@example.com"}'` | `201` |
| Reject invalid customer | `curl -s -w "\n%{http_code}\n" -X POST http://localhost:5154/customers -H "Content-Type: application/json" -d '{"firstName":"Missing","lastName":"Email"}'` | `400` with a problem-details body, never `500` |
| Swagger UI loads | `curl -s -o /dev/null -w "%{http_code}\n" http://localhost:5154/swagger/index.html` | `200` |

Stop the API process once all checks have run.

## 3. Report

Summarize pass/fail for each of the four checks plus the two test
suites in the final response to the user. If anything failed, say so
explicitly and do not describe the backend work as done.

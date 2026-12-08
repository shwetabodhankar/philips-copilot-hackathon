# Customer Management App

[![](https://img.shields.io/badge/Create%20Repo-%E2%86%92-1f883d?style=for-the-badge&logo=github&labelColor=197935)](https://github.com/new?template_owner=epam-agent-forge&template_name=philips-hackathon)

A small customer management application built with .NET Minimal APIs, Entity
Framework Core, SQLite and Next.js. It provides the business context and starter
code for the repository's AI-assisted software development hackathon.

## Project overview

- **Backend:** .NET 10 Minimal API, Entity Framework Core and SQLite
- **Frontend:** Next.js 15, React 19 and TypeScript
- **API documentation:** Swagger / OpenAPI, enabled in Development
- **Authentication:** not implemented

The API lists, retrieves and creates customers through `GET /customers`,
`GET /customers/{id}` and `POST /customers`. The POST request accepts
`firstName`, `lastName` and `email`; the API validates the fields and returns
the created customer with its generated ID. The current web interface still
lists and creates customers; the customer-details page is separate frontend
work. Authentication, search, update and delete are not implemented.

Main directories:

- `backend/` - API and MSTest projects
- `frontend/` - Next.js application and Vitest tests
- `hackathon/` - participant challenge briefs
- `openspec/` - OpenSpec configuration and living specifications
- `.github/` - repository instructions, agents, skills and workflows

## Requirements and quick start

Install Git, the .NET 10 SDK and Node.js 22.20 or later. From the repository
root, restore dependencies and run the checks:

```bash
dotnet tool restore
dotnet restore
npm ci --prefix frontend
dotnet build
dotnet test
npm test --prefix frontend
```

Run the API and frontend in separate terminals:

```bash
dotnet run --project backend/src/CustomerManagement.Api
```

```bash
npm run dev --prefix frontend
```

The API is at `http://localhost:5154`; the frontend is at
`http://localhost:3000`. In Development, the API applies pending migrations
and seeds starter customers on startup. Swagger is at
`http://localhost:5154/swagger`.

To run the frontend checks:

```bash
npm run lint --prefix frontend
npm run build --prefix frontend
```

## API and database

Use Swagger at `http://localhost:5154/swagger` to inspect and call the API.
For example, create a customer with:

```bash
curl -X POST http://localhost:5154/customers \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Ada","lastName":"Lovelace","email":"ada@example.com"}'
```

Retrieve one customer's current stored details using its ID:

```bash
curl -i http://localhost:5154/customers/2
```

`GET /customers/{id}` returns `200 OK` with a JSON object containing `id`,
`firstName`, `lastName` and `email` when the customer exists. A valid ID without
a matching record returns `404 Not Found`, without another customer's record.
IDs must contain only ASCII decimal digits representing an integer from 1 to
2147483647 inclusive. Invalid IDs such as `abc`, `1.5`, `0`, `-1` and
`2147483648` return `400 Bad Request` with a validation-problem response.
Each request reads the current stored record, including changes made before
the request; list/create behavior is unchanged.

The local SQLite database is
`backend/src/CustomerManagement.Api/customers.db`. Development startup creates
the schema and inserts any missing starter customers. To apply migrations
manually, run:

```bash
dotnet ef database update --project backend/src/CustomerManagement.Api
```

To start with the original database and seed data again, stop the API, delete
`customers.db` from the API project directory, and restart it.

## Template repository

When a repository is created from this template, the **Bootstrap template
issues** workflow creates the **View customer details from the customer list**
feature issue. If it is missing, check the Actions tab and run that workflow on
the default branch. After it creates and verifies the issue, it removes its
bootstrap files.

## Troubleshooting

- If `dotnet ef` is not recognised, run `dotnet tool restore`.
- If port 5154 or 3000 is already in use, stop your own earlier app process or
  change the port. Keep the frontend on port 3000 unless you also update the
  API's CORS configuration.
- If the frontend cannot reach the API, check that the API is running at
  `http://localhost:5154`. Set `NEXT_PUBLIC_API_URL` in `frontend/.env.local`
  if it uses another port.
- If a request fails to parse as JSON, use straight double quotes rather than
  smart quotes.

## Hackathon

The participant exercises, in core and stretch order, are listed in
[`hackathon/README.md`](hackathon/README.md). Exercise 0 covers participant
repository setup, including the branch ruleset and the OpenSpec and GitHub
Agentic Workflows CLIs.

For repository conventions, read
[`.github/copilot-instructions.md`](.github/copilot-instructions.md). The PR
requirements are in
[`.github/pull_request_template.md`](.github/pull_request_template.md); the
release procedure is in [the Cut Release skill](.github/skills/cut-release/SKILL.md).

## Dependency vulnerability triage

The manual [Dependency Vulnerability Triage workflow](.github/workflows/dependency-vulnerability-triage.md)
restores and audits the solution and frontend, including transitive and
development dependencies, without upgrading packages or running npm lifecycle
scripts. It publishes one `type: chore` issue, even for clean results. Raw
stdout, stderr and command exit codes are retained in the run's
`dependency-audits` artifact for seven days. Incomplete audits are reported in
that issue and fail the final verification job rather than being called clean.
Startup, authentication or publication failures can prevent issue creation;
a run without its required issue cannot pass verification.

The workflow uses `copilot-requests: write`, not a PAT. This requires an
organization-owned repository with eligible centralized Copilot billing and
Actions access; it cannot run with that authentication in a personal repository.

After editing its Markdown source, validate and regenerate the lock file:

```bash
node --test scripts/dependency-vulnerability-triage.test.mjs
gh aw compile dependency-vulnerability-triage --strict
```

Commit the source and generated lock together. Never hand-edit the lock.
Compilation does not execute the audits or publish an issue.

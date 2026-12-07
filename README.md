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

The app lists and creates customers through `GET /customers` and
`POST /customers`. The POST request accepts `firstName`, `lastName` and `email`;
the API validates the fields and returns the created customer with its generated
ID. `GET /customers/{id}`, authentication, search, update and delete are not
implemented.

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

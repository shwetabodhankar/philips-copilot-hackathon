---
applyTo: "backend/src/CustomerManagement.Api/**"
---

# Backend API conventions

- Keep startup and endpoints in `backend/src/CustomerManagement.Api/Program.cs`.
  Use Minimal APIs, injected `AppDbContext` and async EF Core operations; do not
  introduce controllers or extra service/repository layers without a task need.
- Follow the existing endpoints' `.WithName()`, `.WithTags("Customers")`,
  `.WithSummary()`, `.WithDescription()` and response metadata. Declare success
  types/statuses with `.Produces<T>()` and validation with `.ProducesValidationProblem()`.
- Keep entities and request DTOs separate in `Models/`. Use data annotations and
  the explicit validation pattern in `Models/AddCustomerRequest.cs` and `Program.cs`.
  Return helpful `400` problem-style responses for invalid input, never raw `500`s;
  use `404` for missing resources when adding lookups. Preserve malformed-JSON handling.
- Preserve C# nullable checks. Keep DTO rules, EF mappings and documented
  responses consistent when changing fields or constraints.
- For schema changes, generate a migration with the local EF tool, from the root:
  `dotnet ef migrations add <Name> --project backend/src/CustomerManagement.Api`.
  Include generated migration files and the model snapshot; never hand-edit the
  SQLite schema or database. Development startup applies migrations.
- Preserve `Data/SeedData.cs` matching emails case-insensitively. Repeated seeding
  must not duplicate, overwrite or remove existing customer records.
- Configuration belongs in the existing configuration system, not new hard-coded
  settings. `appsettings.Development.json` owns `ConnectionStrings:Default` and
  `SeedData:Enabled`; CORS in `Program.cs` allows `http://localhost:3000`.

## References and checks

Use `backend/src/CustomerManagement.Api/Program.cs` and
`backend/src/CustomerManagement.Api/Data/AppDbContext.cs` as exemplars.
After dependency setup, run `dotnet build --no-restore` from the repository root.
Cover changed behaviour in the backend test projects; the existing backend
smoke-test rule additionally applies to this scope.

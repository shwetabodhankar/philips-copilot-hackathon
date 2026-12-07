# Planted findings (facilitator only)

> **Facilitators only.** Do not link this page from the participant briefs or the README challenge list. It records what the starter deliberately contains, so facilitators can check workflow output and build a fallback findings issue.

The half-day plan ([`half-day-hackathon-plan.md`](half-day-hackathon-plan.md)) has two agentic-workflow exercises that must find something in the starter:

| Exercise | Workflow | Planted finding |
|---|---|---|
| 1 | Duplicate Code Detector from [`githubnext/agentics`](https://github.com/githubnext/agentics/blob/main/workflows/duplicate-code-detector.md) | Copy-pasted validate-and-map block in two backend files |
| 4 | Participant-written vulnerability triage workflow | `SharpZipLib` 1.3.2 (NuGet) and `lodash` 4.17.20 (npm) |

Both plants keep the existing behaviour and pass all tests. The planted code contains no "planted" comments, so participants cannot spot it by searching.

## 1. Duplicated code

### What was planted

`SeedData.SeedAsync` now validates each missing seed customer before inserting it. It does this with a copy of the `POST /customers` endpoint's validation and mapping code, instead of a shared helper. The seed list is valid, so the validation never fails and seeding behaves as before.

| Location | Lines | Code |
|---|---|---|
| `backend/src/CustomerManagement.Api/Program.cs` (`POST /customers` handler) | 190–209 | Original: `Validator.TryValidateObject` → group `ValidationResult`s into a `Dictionary<string, string[]>` → `Results.ValidationProblem(errors)`; then map `AddCustomerRequest` to `Customer` |
| `backend/src/CustomerManagement.Api/Data/SeedData.cs` (`SeedAsync`) | 66–89 | Copy: same 13-line validation block and identical error-dictionary LINQ; it throws `InvalidOperationException` instead of returning a validation problem; then the same 6-line `Customer` mapping |

About 20 lines are identical apart from indentation and the failure branch. This exceeds the detector's threshold (more than 10 duplicated lines) and matches its "Copy-Paste Programming" and "Repeated code blocks that could be extracted to utilities" categories. Neither file is under a `tests/` directory, so the detector's test-file exclusion does not hide them.

### Expected finding

At least one issue titled `[duplicate-code] ...` that:

- names both `Program.cs` and `Data/SeedData.cs`;
- describes the repeated data-annotation validation (`Validator.TryValidateObject` plus the `GroupBy`/`ToDictionary` error mapping) and, possibly, the request-to-`Customer` mapping;
- recommends extracting a shared helper, for example a `TryValidate(object, out IDictionary<string, string[]>)` method or a `ToCustomer()` mapping on `AddCustomerRequest`.

### Other findings the detector may also report

These existed before the plant. They are acceptable extra findings, not misses:

- The 150-character email limit appears three times: `[MaxLength(150)]` in `Models/AddCustomerRequest.cs`, and `HasMaxLength(150)` plus the `CK_Customers_Email_MaxLength` check constraint in `Data/AppDbContext.cs`.
- The two error-handling middlewares in `Program.cs` both deal with JSON request bodies.

If the run reports only these, it has missed the plant: post the fallback issue.

## 2. Vulnerable dependencies

### What was planted

Both are direct, exact-version pins added with the package managers. Neither package is used by any code, so removing or upgrading either one is safe.

| Ecosystem | Manifest | Package | Pinned | Lockfile |
|---|---|---|---|---|
| NuGet | `backend/src/CustomerManagement.Api/CustomerManagement.Api.csproj` | `SharpZipLib` | `1.3.2` | None (the repository has no NuGet lockfile) |
| npm | `frontend/package.json` (`dependencies`) | `lodash` | `4.17.20` | `frontend/package-lock.json` |

`Newtonsoft.Json` 12.x was rejected because `Microsoft.EntityFrameworkCore.Design` requires 13.0.3 or later, and the downgrade fails restore with `NU1605`.

### Expected findings

`dotnet list package --vulnerable` (from the repository root) reports `SharpZipLib` as the only **top-level** vulnerable package:

| Package | Advisory | CVE | Severity | Fixed in |
|---|---|---|---|---|
| SharpZipLib 1.3.2 | [GHSA-m22m-h4rf-pwq3](https://github.com/advisories/GHSA-m22m-h4rf-pwq3) | CVE-2021-32840 | High | 1.3.3 |
| SharpZipLib 1.3.2 | [GHSA-2x7h-96h5-rq84](https://github.com/advisories/GHSA-2x7h-96h5-rq84) | CVE-2021-32841 | Moderate | 1.3.3 |
| SharpZipLib 1.3.2 | [GHSA-mm6g-mmq6-53ff](https://github.com/advisories/GHSA-mm6g-mmq6-53ff) | CVE-2021-32842 | Moderate | 1.3.3 |

`npm audit --prefix frontend` reports `lodash` as a **direct** dependency:

| Package | Advisory | CVE | Severity | Fixed in |
|---|---|---|---|---|
| lodash 4.17.20 | [GHSA-35jh-r3h4-6jhm](https://github.com/advisories/GHSA-35jh-r3h4-6jhm) | CVE-2021-23337 | High | 4.17.21 |
| lodash 4.17.20 | [GHSA-r5fr-rjxr-66jc](https://github.com/advisories/GHSA-r5fr-rjxr-66jc) | CVE-2026-4800 | High | 4.18.0 |
| lodash 4.17.20 | [GHSA-29mw-wpgm-hmr9](https://github.com/advisories/GHSA-29mw-wpgm-hmr9) | CVE-2020-28500 | Moderate | 4.17.21 |
| lodash 4.17.20 | [GHSA-xxjr-mmjv-4gpg](https://github.com/advisories/GHSA-xxjr-mmjv-4gpg) | CVE-2025-13465 | Moderate | 4.17.23 |

Recommended fix for the triage table: upgrade `SharpZipLib` to 1.3.3 or later and `lodash` to 4.18.0 or later, or remove both, because nothing uses them.

### Background noise (not planted)

Advisory feeds change, so the starter also has unplanted findings, and the list will grow before the event. As of 23 November 2026:

- **NuGet, transitive only:** `System.Security.Cryptography.Pkcs` 9.0.0 (High GHSA-846f-f764-76mx, Moderate GHSA-2fmv-rv2c-59x7). It appears only with `--include-transitive`.
- **npm:** 15 other advisories, including a critical one in the direct dependency `next` and high ones in `undici`, `vite`, `postcss`, `sharp`, `source-map-js` and `brace-expansion`, plus a moderate one in the direct dev dependency `vitest`.

A good triage issue should rank these alongside the plants. The plants are the stable check: if the workflow output does not mention both `SharpZipLib` and `lodash`, it has missed them. Re-run both commands shortly before the event and update this section.

## Reproducing the checks

From the repository root:

```bash
dotnet restore
dotnet list package --vulnerable
dotnet list package --vulnerable --include-transitive
npm ci --prefix frontend
npm audit --prefix frontend
```

Restore also prints `NU1902`/`NU1903` warnings for `SharpZipLib`. These are warnings, so the build and CI still pass.

## Fallback findings issue

If a workflow run is slow or misses a plant, create an issue from the "Expected finding(s)" sections above. Use the duplicate-code table for exercise 1 and the two advisory tables for exercise 4.

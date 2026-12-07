# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

The version of the repository as a whole is held in the root `VERSION` file,
which is the single source of truth. The `version` fields in
`frontend/package.json` and the backend `.csproj` are build metadata for their
own toolchains and are deliberately not kept in step with it.

## [Unreleased]

### Changed

- Spec-driven exercises use OpenSpec 2.1.1: a feature becomes an OpenSpec change
  with `API-n` and `WEB-n` scenarios instead of task issues, and the repository
  now needs Node.js 22.20 or later.

### Removed

- The Technical Architect, Scrum Master and Business Analyst agents, the
  APM-installed skills, the work-graph canvas, the task issue form, and the task,
  workstream and design-stage labels.

## [1.0.0] - 2026-08-20

### Added

- Customer list: the app shows every stored customer, with the backend
  `GET /customers` endpoint returning them ordered by `id`.
- Add a customer: `POST /customers` accepts `firstName`, `lastName` and `email`,
  validates them, saves the record and returns it with its generated `id`; the
  frontend provides an add-customer form that posts through the typed API client.
- Customer validation: first name, last name and email are required, and email
  addresses must have a valid format and be no longer than 150 characters.
  The add-customer form provides inline feedback for missing or overlong email
  addresses, and the API and database enforce the email length limit.
- Structured error handling: failed field validation returns a `400` validation
  problem rather than a raw `500`.
- Idempotent seed data so an empty database starts with a useful set of customers.
- Swagger UI documenting both endpoints.

[Unreleased]: https://github.com/tomtomsptesting/copilot-frontier-engineering-training-app/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/tomtomsptesting/copilot-frontier-engineering-training-app/releases/tag/v1.0.0

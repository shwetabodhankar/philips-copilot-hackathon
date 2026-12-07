# Customer API Delta

## ADDED Requirements

### Requirement: Retrieve an individual customer
The API SHALL return the requested customer's current stored record from `GET /customers/{id}` with 200 OK and a JSON object containing `id`, `firstName`, `lastName` and `email` when that customer exists.
Delivers #1 AC-2

#### Scenario: API-9 The requested customer's current record is returned
- **GIVEN** customer 1 is Ada Lovelace (ada@example.com) and customer 2 is Grace Hopper
- **AND** customer 2's stored email has changed from grace.old@example.com to grace@example.com before the request
- **WHEN** a client sends `GET /customers/2`
- **THEN** the response is 200 OK with `{"id":2,"firstName":"Grace","lastName":"Hopper","email":"grace@example.com"}`
- **AND** neither Ada's record nor Grace's old email is returned

### Requirement: Report a missing customer
The API SHALL return 404 Not Found from `GET /customers/{id}` when the ID is valid but no matching customer exists, without returning another customer's record.
Delivers #1 AC-2

#### Scenario: API-10 A missing customer returns not found
- **GIVEN** customer 1 is Ada Lovelace (ada@example.com) and no customer has ID 999
- **WHEN** a client sends `GET /customers/999`
- **THEN** the response is 404 Not Found
- **AND** no customer record is returned

#### Scenario: API-11 Valid ID boundaries are not rejected as invalid
- **GIVEN** the database holds no customers
- **WHEN** a client sends `GET /customers/1` and, separately, `GET /customers/2147483647`
- **THEN** each response is 404 Not Found rather than 400 Bad Request
- **AND** neither response contains a customer record

### Requirement: Reject an invalid customer ID
The API SHALL accept only IDs consisting of ASCII decimal digits representing integers from 1 to 2147483647 inclusive, and SHALL return 400 Bad Request without a customer record for any other nonempty single ID path segment sent to `GET /customers/{id}`.
Delivers #1 AC-2

#### Scenario: API-12 Malformed customer IDs are rejected
- **GIVEN** customer 1 is Ada Lovelace (ada@example.com)
- **WHEN** a client sends `GET /customers/abc` and, separately, `GET /customers/1.5`
- **THEN** each response is 400 Bad Request
- **AND** neither response contains a customer record

#### Scenario: API-13 Out-of-range customer IDs are rejected
- **GIVEN** customer 1 is Ada Lovelace (ada@example.com)
- **WHEN** a client requests each of `/customers/0`, `/customers/-1` and `/customers/2147483648`
- **THEN** each response is 400 Bad Request
- **AND** no customer record is returned

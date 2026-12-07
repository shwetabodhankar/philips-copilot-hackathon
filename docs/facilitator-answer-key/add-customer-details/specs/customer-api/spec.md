## ADDED Requirements

### Requirement: Get a customer by ID
The API SHALL return the stored record of the customer with the requested integer ID from `GET /customers/{id}`, with the same `id`, `firstName`, `lastName` and `email` fields as `GET /customers`, and SHALL answer 404 Not Found when no customer has that ID.
Delivers #1 AC-2

#### Scenario: API-9 Existing customer is returned
- **GIVEN** the API holds Ada Lovelace (id 1, ada@example.com) and Grace Hopper (id 2, grace@example.com)
- **WHEN** a client sends `GET /customers/2`
- **THEN** the response is 200 OK with id 2, "Grace", "Hopper", "grace@example.com"
- **AND** the body contains no other customer's details

#### Scenario: API-10 Unknown customer returns 404
- **GIVEN** the API holds only Ada Lovelace (id 1, ada@example.com)
- **WHEN** a client sends `GET /customers/99`
- **THEN** the response is 404 Not Found with a problem details body whose `status` is 404
- **AND** the body contains no customer details

#### Scenario: API-11 Non-integer ID returns 404
- **GIVEN** the API holds Ada Lovelace (id 1, ada@example.com)
- **WHEN** a client sends `GET /customers/abc`
- **THEN** the response is 404 Not Found
- **AND** the body contains no customer details

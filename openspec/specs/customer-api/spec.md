# customer-api Specification

## Purpose
The Customer Management HTTP API lets clients list the stored customers and add new ones with a first name, last name and email address.

## Requirements
### Requirement: List customers
The API SHALL return every stored customer from `GET /customers` as a JSON array ordered by ascending `id`, where each customer has `id`, `firstName`, `lastName` and `email`.

#### Scenario: API-1 Customers are listed in ID order
- **GIVEN** Ada Lovelace (ada@example.com) and then Grace Hopper (grace@example.com) have been added to an empty database
- **WHEN** a client sends `GET /customers`
- **THEN** the response is 200 OK with a JSON array of two customers
- **AND** the first is id 1, "Ada", "Lovelace", "ada@example.com" and the second is id 2, "Grace", "Hopper", "grace@example.com"

#### Scenario: API-4 No customers returns an empty list
- **GIVEN** the database holds no customers
- **WHEN** a client sends `GET /customers`
- **THEN** the response is 200 OK with an empty JSON array `[]`

### Requirement: Create a customer
The API SHALL store a customer sent to `POST /customers` with a first name, last name and valid email address, and return the saved customer with its generated `id`.

#### Scenario: API-2 Valid customer is created
- **GIVEN** the database holds no customers
- **WHEN** a client sends `POST /customers` with `{"firstName": "Ada", "lastName": "Lovelace", "email": "ada@example.com"}`
- **THEN** the response is 201 Created with id 1, "Ada", "Lovelace", "ada@example.com"
- **AND** the `Location` header is `/customers/1`

### Requirement: Reject invalid customer details
The API SHALL reject a `POST /customers` request whose first name, last name or email is missing or blank, whose email is not a valid address, or whose email is longer than 150 characters, with a 400 validation problem that names the problem, and SHALL NOT store that customer.

#### Scenario: API-3 Missing required field is rejected
- **WHEN** a client sends `POST /customers` with `{"firstName": "", "lastName": "Lovelace", "email": "ada@example.com"}`
- **THEN** the response is 400 Bad Request with a validation problem titled "One or more validation errors occurred."
- **AND** its errors include "The FirstName field is required."

#### Scenario: API-5 Invalid email address is rejected
- **WHEN** a client sends `POST /customers` with `{"firstName": "Ada", "lastName": "Lovelace", "email": "not-an-email"}`
- **THEN** the response is 400 Bad Request with a validation problem
- **AND** its errors include "The Email field is not a valid e-mail address."

#### Scenario: API-6 Email longer than 150 characters is rejected
- **WHEN** a client sends `POST /customers` with first name "Ada", last name "Lovelace" and a 151-character email made of 139 letters "a" followed by "@example.com"
- **THEN** the response is 400 Bad Request with a validation problem
- **AND** its errors include "The field Email must be a string or array type with a maximum length of '150'."

### Requirement: Explain malformed JSON request bodies
When the API runs in the Development environment, it SHALL answer a `POST /customers` request whose body is not valid JSON with a 400 response that explains the problem, instead of an error page or stack trace.

#### Scenario: API-7 Malformed JSON is rejected with a clear message
- **GIVEN** the API is running in the Development environment
- **WHEN** a client sends `POST /customers` with the JSON content type and the body `{"firstName": "Ada",`
- **THEN** the response is 400 Bad Request with a JSON body whose `title` is "The request body is not valid JSON."
- **AND** the body's `hint` explains that straight quotes (") must be used instead of curly quotes

### Requirement: Accept curly quotes in JSON request bodies
The API SHALL treat curly quotation marks (“ ” ‘ ’) in a JSON request body as straight quotes, so a body pasted from a word processor is still accepted.

#### Scenario: API-8 Curly quotes in the request body are accepted
- **GIVEN** the database holds no customers
- **WHEN** a client sends `POST /customers` with the JSON content type and the body `{“firstName”: “Ada”, “lastName”: “Lovelace”, “email”: “ada@example.com”}`
- **THEN** the response is 201 Created with id 1, "Ada", "Lovelace", "ada@example.com"

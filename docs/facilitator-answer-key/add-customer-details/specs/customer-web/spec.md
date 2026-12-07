## ADDED Requirements

### Requirement: Open a customer's detail page from the list
The web app SHALL make each customer's name in the customer list a link to that customer's detail page at `/customers/{id}`, so the user never has to know or enter a customer ID.
Delivers #1 AC-1

#### Scenario: WEB-7 Selecting a customer's name opens their detail page
- **GIVEN** the customer list shows Ada Lovelace (id 1, ada@example.com) and Grace Hopper (id 2, grace@example.com)
- **WHEN** the user selects the name "Grace Hopper"
- **THEN** the browser opens `/customers/2` without the user entering an ID
- **AND** "grace@example.com" in the list is still a `mailto:grace@example.com` link

### Requirement: Show the customer's own record
The web app SHALL request the customer from the API each time the detail page opens and show the returned first name, last name and email address, or a clear message when the customer cannot be shown.
Delivers #1 AC-1, AC-2

#### Scenario: WEB-8 Detail page shows the selected customer
- **GIVEN** the API returns Grace Hopper (id 2, grace@example.com) for `GET /customers/2`
- **WHEN** the user opens `/customers/2`
- **THEN** the page requests `GET /customers/2` as it opens
- **AND** it shows first name "Grace", last name "Hopper" and email "grace@example.com"

#### Scenario: WEB-9 Unknown customer shows a not-found message
- **GIVEN** the API answers `GET /customers/99` with 404 Not Found
- **WHEN** the user opens `/customers/99`
- **THEN** the page shows "Customer not found." and no customer details
- **AND** the "Back to customers" control is shown

#### Scenario: WEB-10 Failed request shows an error
- **GIVEN** the API answers `GET /customers/2` with HTTP 500
- **WHEN** the user opens `/customers/2`
- **THEN** an alert shows "Failed to load customer (HTTP 500)."
- **AND** the "Back to customers" control is shown

### Requirement: Return to the customer list
The web app SHALL show a "Back to customers" control at the top left of the customer detail page in every state, and selecting it SHALL always open the customer list at `/`.
Delivers #1 AC-3

#### Scenario: WEB-11 Back to customers after selecting a customer
- **GIVEN** the user opened Grace Hopper's detail page by selecting her name in the customer list
- **WHEN** the user selects "Back to customers" at the top left of the page
- **THEN** the browser shows the customer list at `/`

#### Scenario: WEB-12 Back to customers after opening the page directly
- **GIVEN** the user opened `http://localhost:3000/customers/2` directly in a new browser tab
- **WHEN** the user selects "Back to customers" at the top left of the page
- **THEN** the browser shows the customer list at `/`

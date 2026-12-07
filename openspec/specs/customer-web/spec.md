# customer-web Specification

## Purpose
The Customer Management web app lets staff see the stored customers in a list and add a new customer through a form in the browser.

## Requirements
### Requirement: Show the customer list
The web app SHALL show every customer returned by the API on the home page (`/`), with their first name, last name and email address.

#### Scenario: WEB-1 Customer list shows existing customers
- **GIVEN** the API returns Ada Lovelace (id 1, ada@example.com) and Grace Hopper (id 2, grace@example.com)
- **WHEN** the user opens the home page
- **THEN** the list shows a row for "Ada Lovelace" with "ada@example.com" and a row for "Grace Hopper" with "grace@example.com"
- **AND** each email address is a link to `mailto:` that address, for example `mailto:ada@example.com`

#### Scenario: WEB-4 Empty list explains how to add a customer
- **GIVEN** the API returns no customers
- **WHEN** the user opens the home page
- **THEN** the page shows "No customers yet." and "Use the “New customer” button to add your first customer."

### Requirement: Add a customer
The web app SHALL let the user add a customer through the "New customer" form and SHALL show the saved customer in the list once the API accepts it.

#### Scenario: WEB-2 Adding a valid customer shows it in the list
- **GIVEN** the home page shows the customer list and the API is running
- **WHEN** the user selects "New customer", enters first name "Ada", last name "Lovelace" and email "ada@example.com", and selects "Save customer"
- **THEN** the form closes
- **AND** the list shows "Ada Lovelace" with "ada@example.com"

### Requirement: Explain invalid customer input
The web app SHALL show a visible error message, keep the form open with the entered values and keep working when customer input is missing or rejected by the API.

#### Scenario: WEB-3 Invalid input shows an error without crashing
- **GIVEN** the "New customer" form is open
- **WHEN** the user enters first name "Ada" and last name "Lovelace", leaves the email empty, and selects "Save customer"
- **THEN** the form shows "Email is required."
- **AND** the form stays open, nothing is sent to the API and the page keeps working

#### Scenario: WEB-5 API validation message is shown in the form
- **GIVEN** the "New customer" form is open and the API is running
- **WHEN** the user enters a single space as the first name, last name "Lovelace" and email "ada@example.com", and selects "Save customer"
- **THEN** the form shows the API's message "The FirstName field is required."
- **AND** the form stays open with the entered values and no customer is added to the list

### Requirement: Report a failure to load customers
The web app SHALL show an alert with the failure when the customer list cannot be loaded from the API.

#### Scenario: WEB-6 Load failure shows an error
- **GIVEN** the API answers `GET /customers` with HTTP 500
- **WHEN** the user opens the home page
- **THEN** an alert shows "Failed to load customers (HTTP 500)."
- **AND** the "New customer" button is still available

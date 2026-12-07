# Customer Web Delta

## ADDED Requirements

### Requirement: Open details from a customer name
The web app SHALL let a user select a customer's name in the list on `/` to open a separate page at `/customers/{id}` for that customer without entering an ID.
Delivers #1 AC-1

#### Scenario: WEB-7 Selecting a name opens the matching customer page
- **GIVEN** the home page lists Ada Lovelace (ID 1, ada@example.com) and Grace Hopper (ID 2, grace@example.com)
- **WHEN** the user selects the name "Grace Hopper"
- **THEN** the browser opens `/customers/2`
- **AND** the resulting detail page displays Grace Hopper and grace@example.com, not Ada's details
- **AND** the user does not have to enter a customer ID

### Requirement: Display freshly retrieved customer details
The web app SHALL retrieve the identified customer's own record each time a detail page opens, including direct URL navigation, and display the returned first name, last name and email rather than rely on a previously loaded list record.
Delivers #1 AC-2

#### Scenario: WEB-8 Opening details retrieves data newer than the list
- **GIVEN** the list shows Grace Hopper (ID 2) with grace.old@example.com
- **AND** Grace's stored email changes to grace@example.com before the detail page opens
- **WHEN** the user selects "Grace Hopper" from the list
- **THEN** the detail page retrieves customer 2 and displays "Grace", "Hopper" and "grace@example.com"
- **AND** it does not display grace.old@example.com as the customer's details
- **WHEN** Grace's stored email changes to grace.new@example.com and the user reopens the detail page from the list
- **THEN** the reopened page retrieves customer 2 again and displays grace.new@example.com

#### Scenario: WEB-9 A directly opened detail page retrieves its own record
- **GIVEN** customer 1 is Ada Lovelace (ada@example.com)
- **AND** the user has not loaded the customer list
- **WHEN** the user opens `/customers/1` directly
- **THEN** the page retrieves customer 1 and displays "Ada", "Lovelace" and "ada@example.com"

### Requirement: Distinguish an unavailable customer from an invalid ID
The web app SHALL display "Customer not found" when detail retrieval returns 404 and "Invalid customer ID" when the ID is invalid or detail retrieval returns 400, without displaying a customer record in either state.
Delivers #1 AC-2

#### Scenario: WEB-10 A customer missing when details are opened is reported
- **GIVEN** the list previously showed customer 2, Grace Hopper
- **AND** customer 2 no longer exists when the detail request is made
- **WHEN** the user opens `/customers/2` and retrieval returns 404
- **THEN** the page shows "Customer not found"
- **AND** it displays neither the old Grace record nor another customer's details

#### Scenario: WEB-11 Invalid customer IDs have a clear message
- **GIVEN** the user can navigate directly to a customer detail URL
- **WHEN** the user opens each of `/customers/abc`, `/customers/1.5`, `/customers/0`, `/customers/-1` and `/customers/2147483648`
- **THEN** each page shows "Invalid customer ID"
- **AND** it does not show "Customer not found" or any customer record
- **AND** a 400 response for a detail request is presented as "Invalid customer ID"

### Requirement: Explain detail loading and request failures
The web app SHALL show "Loading customer..." while a detail request is pending and an alert reading "Could not load customer details. Please try again later." for a network or HTTP 5xx failure, without displaying stale customer details or misreporting either state as not found.
Delivers #1 AC-2

#### Scenario: WEB-12 Pending requests show loading without stale details
- **GIVEN** customer 1, Ada Lovelace, was previously displayed
- **WHEN** the user opens `/customers/2` while its detail response is delayed
- **THEN** the page shows "Loading customer..."
- **AND** it does not display Ada's details or "Customer not found"
- **WHEN** the request succeeds with Grace Hopper (ID 2, grace@example.com)
- **THEN** loading ends and the page displays Grace's first name, last name and email

#### Scenario: WEB-13 Detail request failures show an alert
- **GIVEN** customer 1's detail response fails with HTTP 500 or, separately, cannot be obtained because of a network failure
- **WHEN** the user opens `/customers/1`
- **THEN** loading ends and an alert shows "Could not load customer details. Please try again later."
- **AND** the page does not display a customer record or "Customer not found"

### Requirement: Return to the customer list independently of history
The detail page SHALL keep a top-left control labelled "Back to customers", presented as a button, available in loading, success, not-found, invalid-ID and request-failure states, and selecting it SHALL navigate to `/` regardless of how the user arrived.
Delivers #1 AC-3

#### Scenario: WEB-14 Return to the list after selecting a customer
- **GIVEN** the user selected "Ada Lovelace" in the list and is viewing `/customers/1`
- **WHEN** the user selects the top-left "Back to customers" button
- **THEN** the browser opens `/` and displays the customer list

#### Scenario: WEB-15 Return to the list after direct navigation
- **GIVEN** the user opens `/customers/1` directly in a new tab without visiting the list
- **WHEN** the user selects the top-left "Back to customers" button
- **THEN** the browser opens `/` and displays the customer list rather than relying on a previous history entry

#### Scenario: WEB-16 Return to the list from loading and error states
- **GIVEN** the user separately opens `/customers/2` with a pending response, `/customers/999` returning 404, `/customers/abc` with an invalid ID, and `/customers/1` with an HTTP 500 or network failure
- **WHEN** the user selects the top-left "Back to customers" button in each state
- **THEN** the browser opens `/` in every case

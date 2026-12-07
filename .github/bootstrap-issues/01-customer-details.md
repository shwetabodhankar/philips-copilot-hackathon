# [Feature]: View customer details from the customer list

### 1. Summary
Enable a user to open a separate page from the customer list and see that customer's details from their own record. [M02-02, M02-01]

### 2. Background and Business Motivation
- Staff can find a customer in the list but currently go to other systems or ask a colleague to learn more. The transcript mentions the old account tool and a personal spreadsheet as examples; it does not confirm these are the only systems. [M01-02, M01-07]
- Support wants to confirm the right customer during calls, including when names are similar or email domains are shared. The agreed first-version fields are considered sufficient for that purpose. [M01-04, M02-01]
- Staff will be able to see the customer's own record rather than rely on copied list data or a stand-in. [M02-01]

### 3. Source Material
- `transcripts/meeting-01.md` — product-owner catch-up on 14 April. [M01]
- `transcripts/meeting-02.md` — customer detail follow-up on 23 April. [M02]
- Meeting 1 passage references: M01-01 current state; M01-02 lookup problem; M01-03 list-to-customer need; M01-04 current data and identification; M01-05 possible future information; M01-06 users and scale; M01-07 success and interaction expectations; M01-08 decisions and follow-up.
- Meeting 2 passage references: M02-01 data scope and customer record; M02-02 page and navigation; M02-03 user scale; M02-04 confirmed read-back and close.

### 4. Confirmed Requirements
- A user can select a customer's name in the customer list to open a separate page for that customer, without needing to remember or enter a customer ID. [M01-03, M01-07, M02-02]
- When the page opens, it shows that customer's own record, retrieved at that time, with first name, last name and email address. [M01-04, M02-01, M02-04]
- The customer detail page has a button in the top left labelled “Back to customers”. Selecting it returns the user to the customer list regardless of how they arrived at the detail page. [M02-02, M02-04]
- Support is an intended user group; the feature is designed for a maximum of 100 users. The requirements do not restrict the user group to Support only. [M01-06, M02-03]

### 5. Out of Scope / Deferred
- Additional customer data is deferred until there is an agreed requirement for another field. [M02-01]
- A rollout designed for more than 100 users is not planned for this feature; revisit that scale in a future version if needed. [M02-03]

### 6. Acceptance Criteria
- **AC-1:** Given a user has found a customer in the customer list, when the user selects that customer's name, then a separate page for that customer opens without the user needing to remember or enter a customer ID. [M01-03, M01-07, M02-02]
- **AC-2:** Given a customer detail page is opened, then it shows that customer's own record with first name, last name and email address, retrieved when the page opens. [M02-01, M02-04]
- **AC-3:** Given a user is on a customer detail page, when they select the top-left “Back to customers” button, then they return to the customer list regardless of how they arrived at the detail page. [M02-02, M02-04]

### 7. Open Questions
None. Meeting 2 confirmed the feature decisions and stated that nothing remains outstanding. Any additional customer fields or a rollout above 100 users are deferred as stated above. [M02-01, M02-03, M02-04]

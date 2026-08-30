# Test Cases — OrangeHRM

**Application under test:** `https://opensource-demo.orangehrmlive.com`
**Modules covered:** Authentication (Login), Admin › User Management, PIM › Employee List

Rows marked **DDT** are generated at run time from a sheet in
[`data/testData.xlsx`](../data/testData.xlsx) — one test per data row.

---

## Login

**Automated in:** [`tests/login/login.spec.js`](../tests/login/login.spec.js)
**Data sources:** `LoginNegative`, `LoginValidation`, `TestInputs`, `ExpectedMessages` sheets

| ID | Title | Preconditions | Steps | Expected Result | Priority | Automated |
|---|---|---|---|---|---|---|
| TC_LOGIN_01 | Login page renders all required elements | Browser open | 1. Navigate to the login URL | Branding image loads; username field, password field, Login button and "Forgot your password?" link are visible | High | Yes |
| TC_LOGIN_02 | Successful login lands on the dashboard | On login page | 1. Enter valid credentials<br>2. Click Login | Redirected to `/dashboard/index`; Dashboard heading and user dropdown visible | Critical | Yes |
| TC_LOGIN_03 | Login fails with invalid username + invalid password | On login page | 1. Enter unregistered username<br>2. Enter any password<br>3. Click Login | "Invalid credentials" alert; user stays on the login page | Critical | Yes (DDT) |
| TC_LOGIN_04 | Login fails with valid username + invalid password | On login page | 1. Enter username `Admin`<br>2. Enter a wrong password<br>3. Click Login | "Invalid credentials" alert; user stays on the login page | Critical | Yes (DDT) |
| TC_LOGIN_05 | Login rejects injection-style input | On login page | 1. Enter `' OR '1'='1` as username<br>2. Enter any password<br>3. Click Login | Rejected with "Invalid credentials"; no navigation or error leak | Medium | Yes (DDT) |
| TC_LOGIN_06 | Validation error when username is empty | On login page | 1. Leave username blank<br>2. Enter a password<br>3. Click Login | One "Required" message shown; no navigation | High | Yes (DDT) |
| TC_LOGIN_07 | Validation error when password is empty | On login page | 1. Enter a username<br>2. Leave password blank<br>3. Click Login | One "Required" message shown; no navigation | High | Yes (DDT) |
| TC_LOGIN_08 | Validation error when both fields are empty | On login page | 1. Leave both blank<br>2. Click Login | Two "Required" messages shown; no navigation | High | Yes (DDT) |
| TC_LOGIN_09 | Password field masks input | On login page | 1. Type into the password field | Field `type` attribute is `password` | Medium | Yes |
| TC_LOGIN_10 | "Forgot your password?" opens the reset page | On login page | 1. Click "Forgot your password?" | Navigated to `requestPasswordResetCode` | Medium | Yes |
| TC_LOGIN_11 | Logout returns the user to the login page | Logged in | 1. Open user dropdown<br>2. Click Logout | Redirected back to the login page; Login button visible | Medium | Yes |

---

## Admin › User Management

**Automated in:** [`tests/admin/adminUserManagement.spec.js`](../tests/admin/adminUserManagement.spec.js)
**Data sources:** `AdminUserSearch`, `AdminRoleFilter`, `ExpectedColumns`, `TestInputs` sheets

| ID | Title | Preconditions | Steps | Expected Result | Priority | Automated |
|---|---|---|---|---|---|---|
| TC_ADMIN_01 | Admin module loads from the side menu | Logged in | 1. Click "Admin" in the side menu | Breadcrumb reads "Admin / User Management"; URL contains `viewSystemUsers` | High | Yes |
| TC_ADMIN_02 | Search filters and results table render | On Admin page | 1. Observe the page | Username filter, Search and Reset buttons and at least one result row are visible | High | Yes |
| TC_ADMIN_03 | System users table exposes the expected columns | On Admin page | 1. Read the table header row | Columns include Username, User Role, Employee Name, Status | Medium | Yes |
| TC_ADMIN_04 | Existing username returns at least one record | On Admin page | 1. Enter an existing username<br>2. Click Search | Results contain a row whose Username matches the search term | High | Yes (DDT) |
| TC_ADMIN_05 | Unknown username returns no records | On Admin page | 1. Enter a non-existent username<br>2. Click Search | "No Records Found" is shown and the table has zero rows | High | Yes (DDT) |
| TC_ADMIN_06 | Filtering by the Admin role returns only Admin users | On Admin page | 1. Select User Role = Admin<br>2. Click Search | Every returned row's User Role cell reads "Admin" | High | Yes (DDT) |
| TC_ADMIN_07 | Reset clears the username filter | On Admin page | 1. Type into the Username filter<br>2. Click Reset | Username filter is emptied | Medium | Yes |
| TC_ADMIN_08 | Reported record count is consistent with rendered rows | On Admin page | 1. Read the "(N) Records Found" banner<br>2. Count the rendered rows | Banner reports a positive total that is >= the rows rendered on the page | Medium | Yes |
| TC_ADMIN_09 | Filtering by the ESS role returns only ESS users | On Admin page | 1. Select User Role = ESS<br>2. Click Search | Every returned row's User Role cell reads "ESS" | High | Yes (DDT) |

---

## PIM › Employee List

**Automated in:** [`tests/pim/pimEmployeeList.spec.js`](../tests/pim/pimEmployeeList.spec.js)
**Data sources:** `PimEmployeeSearch`, `ExpectedColumns`, `TestInputs` sheets

| ID | Title | Preconditions | Steps | Expected Result | Priority | Automated |
|---|---|---|---|---|---|---|
| TC_PIM_01 | PIM module loads from the side menu | Logged in | 1. Click "PIM" in the side menu | Breadcrumb reads "PIM"; URL contains `viewEmployeeList` | High | Yes |
| TC_PIM_02 | Search filters and results table render | On PIM page | 1. Observe the page | Employee Id and Employee Name filters, Search/Reset buttons and result rows are visible | High | Yes |
| TC_PIM_03 | Employee list table exposes the expected columns | On PIM page | 1. Read the table header row | Columns include Id, Last Name, Job Title, Employment Status, Sub Unit | Medium | Yes |
| TC_PIM_04 | Unknown employee id returns no records | On PIM page | 1. Enter a non-existent employee id<br>2. Click Search | "No Records Found" is shown and the table has zero rows | High | Yes (DDT) |
| TC_PIM_05 | Blank employee id returns the full employee list | On PIM page | 1. Leave Employee Id blank<br>2. Click Search | Rows are returned and the record-count banner reports a positive total | Medium | Yes (DDT) |
| TC_PIM_06 | Reset restores the full list after a narrowing search | On PIM page | 1. Note the initial record count<br>2. Search a non-existent id<br>3. Click Reset | Filter is cleared and the record count returns to its initial value | High | Yes |

---

## Cross-browser coverage
Every case above runs on all three configured Playwright projects — Chromium,
Firefox and WebKit — so browser compatibility is covered by the matrix rather
than by a separate test case.

## Traceability
Every row maps to a `test(...)` block whose title is prefixed with the case ID.
For DDT rows the ID comes from the `testCaseId` column of the corresponding
sheet, so adding a data row adds a traceable test without touching spec code.

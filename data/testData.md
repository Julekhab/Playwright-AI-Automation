# Test data

> **Generated file — do not edit.** Rebuild with `npm run data:generate`
> after changing `scripts/generateTestData.js`.

A readable mirror of [`testData.xlsx`](./testData.xlsx), which is the file the
tests actually read. The workbook is binary, so this Markdown exists to make
the data reviewable in an editor and diffable in git.

One test is generated per row; each row’s `testCaseId` becomes the prefix of
the generated test title.

## LoginNegative

Negative login scenarios (one test per row).

| testCaseId | scenario | username | password | expectedError |
| --- | --- | --- | --- | --- |
| TC_LOGIN_03 | invalid username and invalid password | InvalidUser | WrongPassword123 | Invalid credentials |
| TC_LOGIN_04 | valid username and invalid password | Admin | IncorrectPassword1 | Invalid credentials |
| TC_LOGIN_05 | injection-style input is rejected | ' OR '1'='1 | anything | Invalid credentials |

## LoginValidation

Required-field cases and their expected message count.

| testCaseId | scenario | username | password | expectedMessageCount |
| --- | --- | --- | --- | --- |
| TC_LOGIN_06 | username is empty | _(blank)_ | anyPassword123 | 1 |
| TC_LOGIN_07 | password is empty | anyUser | _(blank)_ | 1 |
| TC_LOGIN_08 | both fields are empty | _(blank)_ | _(blank)_ | 2 |

## AdminUserSearch

Admin > User Management username searches.

| testCaseId | scenario | username | expectedOutcome |
| --- | --- | --- | --- |
| TC_ADMIN_04 | existing username returns at least one record | Admin | records |
| TC_ADMIN_05 | unknown username returns no records | NoSuchUser12345 | none |

## AdminRoleFilter

Admin > User Management role filtering (one row per role).

| testCaseId | scenario | role |
| --- | --- | --- |
| TC_ADMIN_06 | filtering by the Admin role returns only Admin users | Admin |
| TC_ADMIN_09 | filtering by the ESS role returns only ESS users | ESS |

## PimEmployeeSearch

PIM > Employee List employee-id searches.

| testCaseId | scenario | employeeId | expectedOutcome |
| --- | --- | --- | --- |
| TC_PIM_04 | unknown employee id returns no records | 999999999 | none |
| TC_PIM_05 | blank employee id returns the full employee list | _(blank)_ | records |

## ExpectedColumns

Expected table columns per module (comma-separated).

| module | columns |
| --- | --- |
| Admin | Username, User Role, Employee Name, Status |
| PIM | Id, Last Name, Job Title, Employment Status, Sub Unit |

## TestInputs

Throwaway input values, as key/value.

| key | value |
| --- | --- |
| genericPassword | anyValue123 |
| adminResetFilterValue | SomeUserToClear |
| pimNonExistentEmployeeId | 999999999 |

## ExpectedMessages

Expected UI copy, as key/value.

| key | value |
| --- | --- |
| invalidCredentials | Invalid credentials |
| requiredField | Required |
| noRecordsFound | No Records Found |
| dashboardHeading | Dashboard |
| adminHeading | Admin |
| adminSubHeading | User Management |
| pimHeading | PIM |

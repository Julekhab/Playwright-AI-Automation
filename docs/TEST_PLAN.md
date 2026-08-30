# Test Plan — OrangeHRM

## 1. Objective
Verify that the core OrangeHRM demo modules behave correctly: authentication
(valid/invalid credentials, field validation, session handling), Admin › User
Management record search and filtering, and PIM › Employee List record search
and filtering.

## 2. Application Under Test
- **Name:** OrangeHRM OS Demo
- **URL:** https://opensource-demo.orangehrmlive.com
- **Modules:** Authentication (Login), Admin › User Management, PIM › Employee List

## 3. Scope

### In scope
- Login page UI elements, successful authentication, negative authentication
  scenarios, required-field validation, password masking, and logout.
- Admin › User Management: module navigation, filter/table rendering, column
  contract, username search (positive and negative), user-role filtering,
  filter reset, and record-count consistency.
- PIM › Employee List: module navigation, filter/table rendering, column
  contract, employee-id search (positive and negative), and filter reset.
- Cross-browser execution on Chromium, Firefox and WebKit.

### Out of scope
- "Forgot password" full email-reset flow.
- Account lockout / rate-limiting policies.
- Backend/API-level testing.
- **Record creation, update or deletion.** The demo instance is a shared public
  database, so the suite is deliberately read-only — see §9.
- Accessibility and performance testing (candidates for a future test plan).

## 4. Test Approach
- **Type:** Functional UI regression, automated end-to-end.
- **Design technique:** Equivalence partitioning (valid vs. invalid inputs),
  negative/boundary testing (empty fields, non-existent records), and
  data-driven repetition of the same flow across multiple data rows.
- **Architecture:** Page Object Model with orchestrated Playwright fixtures.
  Page classes live in [`pages`](../pages), separate from the
  specifications in `tests/<module>/`. Fixtures
  ([`fixtures`](../fixtures)) form an explicit prerequisite chain:

  ```
  page -> loginPage -> dashboardPage -> adminPage
                                     -> pimPage
  ```

  A spec declares only the deepest page it needs; authentication and navigation
  are resolved automatically by the fixture it depends on.
- **Data:** Data-driven from [`data/testData.xlsx`](../data/testData.xlsx).
  Each sheet drives one scenario group and one test is generated per row; column
  contracts, filter values, filler inputs and expected UI copy are all sourced
  from the workbook rather than hard-coded in specs, so scenarios can be added
  or adjusted without touching code. The valid credential pair is the single
  exception — it is environment-driven via `.env` (see `.env.example`) so real
  credentials are never committed.

## 5. Test Environment
| Item | Detail |
|---|---|
| Application URL | https://opensource-demo.orangehrmlive.com |
| Browsers | Chromium, Firefox, WebKit (configured as Playwright projects) |
| Framework | Playwright Test + JavaScript (CommonJS) |
| Test data | `data/testData.xlsx`; credentials from `.env` |
| CI | GitHub Actions (`.github/workflows/playwright.yml`) |

## 6. Entry Criteria
- Application is reachable and returns HTTP 200.
- Node.js, npm dependencies and Playwright browsers are installed.
- `data/testData.xlsx` is present (regenerate with `npm run data:generate`).

## 7. Exit Criteria
- 100% of planned test cases executed across all three browser projects.
- No open Priority-1 (Critical/High) defects.
- HTML report generated and archived as a CI artifact.

## 8. Deliverables
- [Test cases](./TEST_CASES.md)
- Automated suites: [`tests/login`](../tests/login), [`tests/admin`](../tests/admin),
  [`tests/pim`](../tests/pim)
- HTML test report (`playwright-report/`, generated per run)

## 9. Risks & Assumptions
- The public demo instance is shared and may be reset or made unavailable at any
  time, which can cause failures unrelated to the code under test.
- Demo credentials (`Admin` / `admin123`) are assumed stable; if the vendor
  changes them, update `VALID_USERNAME` / `VALID_PASSWORD` in `.env`.
- **No test data is created, modified or deleted.** Writing to a shared public
  demo would pollute it for other users and make record counts
  non-deterministic, so assertions such as TC_ADMIN_08 and TC_PIM_06 compare
  counts relative to what is already present rather than to fixed numbers.
- Record counts and employee names on the demo instance change over time, so no
  test asserts an absolute count or a specific employee record.

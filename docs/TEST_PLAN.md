# Test Plan — OrangeHRM Login

## 1. Objective
Verify that the Login feature of the OrangeHRM demo application behaves correctly for
valid credentials, invalid credentials, missing-field validation, UI element presence,
and session handling (login/logout).

## 2. Application Under Test
- **Name:** OrangeHRM OS Demo
- **URL:** https://opensource-demo.orangehrmlive.com/web/index.php/auth/login
- **Module:** Authentication (Login)

## 3. Scope

### In scope
- Login page UI elements (logo, username field, password field, login button,
  "Forgot your password?" link).
- Successful authentication with valid credentials.
- Negative authentication scenarios (invalid username, invalid password, both invalid).
- Client-side required-field validation.
- Password field masking.
- Post-login session verification (dashboard load) and logout.

### Out of scope
- "Forgot password" full email-reset flow.
- Account lockout / rate-limiting policies.
- Backend/API-level authentication testing.
- Accessibility and performance testing (candidates for a future test plan).

## 4. Test Approach
- **Type:** Functional UI regression, automated end-to-end.
- **Design technique:** Equivalence partitioning (valid vs. invalid credential pairs)
  and boundary/negative testing (empty fields).
- **Architecture:** Page Object Model (POM) with orchestrated Playwright fixtures —
  see [`tests/pages`](../tests/pages) and [`tests/fixtures`](../tests/fixtures).
- **Data:** Data-driven via [`tests/data/loginData.json`](../tests/data/loginData.json)
  (negative credentials, expected copy); the valid credential pair is environment-driven
  via `.env` (see `.env.example`) and merged in [`tests/data/loginData.js`](../tests/data/loginData.js).

## 5. Test Environment
| Item | Detail |
|---|---|
| Application URL | https://opensource-demo.orangehrmlive.com |
| Browsers | Chromium, Firefox, WebKit (configured as Playwright projects) |
| Framework | Playwright Test + JavaScript |
| Test data | Public OrangeHRM demo credentials (`Admin` / `admin123`) |
| CI | GitHub Actions (`.github/workflows/playwright.yml`) |

## 6. Entry Criteria
- Application login page is reachable and returns HTTP 200.
- Test environment has Node.js, npm dependencies, and Playwright browsers installed.

## 7. Exit Criteria
- 100% of planned login test cases executed.
- No open Priority-1 (Critical/High) defects on the login flow.
- Test report (HTML) generated and archived as a CI artifact.

## 8. Deliverables
- [Test cases](./TEST_CASES.md)
- Automated test suite: [`tests/login/login.spec.js`](../tests/login/login.spec.js)
- HTML test report (`playwright-report/`, generated per run)

## 9. Risks & Assumptions
- The public demo instance is shared and may be reset or made unavailable at any time,
  which can cause flaky/unexpected failures unrelated to the code under test.
- Demo credentials (`Admin` / `admin123`) are assumed stable; if the vendor changes
  them, update `.env` (or `VALID_USERNAME` / `VALID_PASSWORD`) accordingly.
- No test user creation/deletion is performed against the shared demo instance.

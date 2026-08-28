# Test Cases — OrangeHRM Login

**Feature:** Authentication — Login
**Page under test:** `https://opensource-demo.orangehrmlive.com/web/index.php/auth/login`
**Automated in:** [`tests/login/login.spec.js`](../tests/login/login.spec.js)

| ID | Title | Preconditions | Steps | Expected Result | Priority | Automated |
|---|---|---|---|---|---|---|
| TC_LOGIN_01 | Login page renders all required elements | Browser open | 1. Navigate to the login URL | Logo, username field, password field, Login button, and "Forgot your password?" link are all visible | High | Yes |
| TC_LOGIN_02 | Successful login with valid credentials | On login page | 1. Enter valid username `Admin`<br>2. Enter valid password `admin123`<br>3. Click Login | User is redirected to `/dashboard/index` and the Dashboard heading is visible | Critical | Yes |
| TC_LOGIN_03 | Login fails with invalid username + invalid password | On login page | 1. Enter an unregistered username<br>2. Enter any password<br>3. Click Login | Error alert "Invalid credentials" is shown; user stays on the login page | Critical | Yes |
| TC_LOGIN_04 | Login fails with valid username + invalid password | On login page | 1. Enter username `Admin`<br>2. Enter a wrong password<br>3. Click Login | Error alert "Invalid credentials" is shown; user stays on the login page | Critical | Yes |
| TC_LOGIN_05 | Validation error when username is empty | On login page | 1. Leave username blank<br>2. Enter a password<br>3. Click Login | "Required" validation message shown under the username field; no navigation occurs | High | Yes |
| TC_LOGIN_06 | Validation error when password is empty | On login page | 1. Enter a username<br>2. Leave password blank<br>3. Click Login | "Required" validation message shown under the password field; no navigation occurs | High | Yes |
| TC_LOGIN_07 | Validation error when both fields are empty | On login page | 1. Leave both fields blank<br>2. Click Login | "Required" validation messages shown under both fields; no navigation occurs | High | Yes |
| TC_LOGIN_08 | Password field masks input | On login page | 1. Click into the password field<br>2. Type any value | Field's `type` attribute is `password` (characters rendered as dots) | Medium | Yes |
| TC_LOGIN_09 | "Forgot your password?" link navigates correctly | On login page | 1. Click "Forgot your password?" | User is navigated to the password-reset request page (`requestPasswordResetCode`) | Medium | Yes |
| TC_LOGIN_10 | Logout returns user to the login page | User is logged in | 1. Open the user dropdown<br>2. Click Logout | User is redirected back to the login page | Medium | Yes |
| TC_LOGIN_11 | Login rejects basic injection-style input | On login page | 1. Enter `' OR '1'='1` as username<br>2. Enter any password<br>3. Click Login | Login is rejected with "Invalid credentials"; no unexpected navigation or error leak | Medium | Yes |
| TC_LOGIN_12 | Cross-browser smoke check | Browser matrix (Chromium / Firefox / WebKit) | 1. Repeat TC_LOGIN_02 on each configured browser project | Login succeeds consistently across all supported browsers | Low | Yes (via Playwright projects) |

## Traceability
Every "Yes" row above maps to a `test(...)` block in
[`tests/login/login.spec.js`](../tests/login/login.spec.js); test titles reference the
`TC_LOGIN_xx` ID for traceability.

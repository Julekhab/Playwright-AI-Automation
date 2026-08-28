---
name: orangehrm-login-automation
description: Use when writing, extending, or debugging Playwright tests for the OrangeHRM demo app (opensource-demo.orangehrmlive.com) in this repo — covers the Page Object Model conventions, fixtures, JSON test data, and how to run/inspect tests via the Playwright CLI and MCP agent.
---

# OrangeHRM Login Automation

This skill documents how this repository's Playwright + JavaScript framework is
organized, so new tests and page objects are added consistently instead of ad hoc.

## Application under test
- URL: `https://opensource-demo.orangehrmlive.com/web/index.php/auth/login`
- Public demo credentials default to `Admin` / `admin123` (overridable via `.env`,
  see `.env.example`).

## Project layout
Everything lives under `tests/` — there is no separate `src/`.
```
tests/
  config/environment.js   # single source of env vars (baseUrl, credentials, paths)
  data/loginData.json     # data-driven test data (negative creds, expected copy)
  data/loginData.js       # loader: merges loginData.json + env-sourced valid creds
  pages/                  # Page Object Model classes (one class per page)
  fixtures/testFixtures.js# orchestration: wires page objects into `test`
  login/login.spec.js     # spec files, grouped by feature folder
docs/
  TEST_PLAN.md            # scope, approach, environment, entry/exit criteria
  TEST_CASES.md           # traceable test case table (TC_LOGIN_xx)
```

## Conventions (must follow)
- **camelCase** for all variables, functions, and file names (`loginPage.js`,
  `fillUsername()`). Classes stay PascalCase (`LoginPage`). Enforced by
  `eslint.config.js`'s `camelcase` rule — run `npm run lint`.
- **Plain JavaScript, CommonJS**: use `require`/`module.exports` everywhere (matches
  `"type": "commonjs"` in `package.json`) — don't mix in ESM `import`/`export`.
- **DRY / Page Object Model**: every page's locators and actions live in one class
  under `tests/pages`, extending `BasePage` for shared behavior (`goto`, URL waits).
  Specs never contain raw selectors — always go through a page-object property/method.
- **Data-driven, no hard-coded literals in specs**: negative credentials and expected
  copy live in `tests/data/loginData.json`; the one environment-varying value (valid
  login credentials) comes from `.env` via `tests/config/environment.js`, merged in
  `tests/data/loginData.js`. Add new data by extending the JSON file, not the spec.
- **Fixtures over manual instantiation**: specs import `test`/`expect` from
  `../fixtures/testFixtures`, which auto-injects `loginPage` (already navigated) and
  `dashboardPage`. Add new pages as fixtures there when you add a new page object.
- **Traceability**: every automated test title is prefixed with its `TC_LOGIN_xx`
  ID from `docs/TEST_CASES.md`. Adding a test case to that doc without an
  automated counterpart should be flagged as a gap.

## Adding a new test
1. Add/extend the test case row in `docs/TEST_CASES.md` (ID, steps, expected result).
2. If a new page is involved, create `tests/pages/<name>Page.js` extending `BasePage`,
   then register it as a fixture in `tests/fixtures/testFixtures.js`.
3. Add any new data to `tests/data/loginData.json` (or a new `<feature>Data.json`).
4. Write the spec in the matching `tests/<feature>/` folder, importing from
   `../fixtures/testFixtures`.
5. Run `npm run lint && npm test` before considering it done.

## Running tests
- `npm test` — headless, all browsers (chromium/firefox/webkit).
- `npm run test:headed` / `npm run test:ui` / `npm run test:debug` — interactive modes.
- `npm run test:login` — just the login suite.
- `npm run report` — open the last HTML report.

## Playwright CLI
`@playwright/test` is a local devDependency (v1.62.1) — always invoke it via `npx
playwright <command>` (or the `npm run` scripts above) so the pinned local version is
used, not a global install. Useful ad hoc commands:
- `npx playwright codegen <url>` — record a new page's selectors interactively.
- `npx playwright show-report` — open the last HTML report.

## Using the Playwright MCP agent
`@playwright/mcp` is installed as a local devDependency and registered in this
repo's `.mcp.json`, letting an MCP-enabled agent drive a real browser (navigate,
click, fill, snapshot the accessibility tree) directly in chat — useful for
exploring the app before writing a page object, or for reproducing a failing test
interactively.
- It starts automatically for MCP-enabled clients that read `.mcp.json` in this
  project.
- Typical use: ask to "navigate to the login page and list the form fields" to
  confirm selectors before hardcoding them into a page object.
- Run it standalone with `npm run mcp` (binary: `playwright-mcp`) if you need to
  point another MCP client at it manually.

## Common pitfalls specific to this app
- The login error banner (`.oxd-alert-content-text`) reads exactly
  `"Invalid credentials"` — match it verbatim (see `expectedMessages` in
  `tests/data/loginData.json`).
- Required-field messages (`.oxd-input-field-error-message`) render
  **asynchronously** after submit. Always assert with a retrying web-first
  assertion — `expect(locator).toHaveCount(n)` — never a one-shot `.count()` call,
  or the test races the UI and flakes. Submitting a fully empty form yields
  **two** messages, not one.
- After a successful login, wait for the URL to contain
  `/web/index.php/dashboard/index` before asserting on dashboard content — the
  SPA renders after a redirect.

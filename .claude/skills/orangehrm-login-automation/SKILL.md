---
name: orangehrm-login-automation
description: Use when writing, extending, or debugging Playwright tests for the OrangeHRM demo app (opensource-demo.orangehrmlive.com) in this repo — covers the Page Object Model conventions, the fixture dependency chain, Excel-driven test data, and how to run/inspect tests via the Playwright CLI and MCP agent.
---

# OrangeHRM Automation

How this repository's Playwright + JavaScript framework is organized, so new
tests and page objects are added consistently instead of ad hoc.

## Application under test
- Base URL: `https://opensource-demo.orangehrmlive.com`
- Modules covered: Login, Admin › User Management, PIM › Employee List.
- Public demo credentials default to `Admin` / `admin123` (overridable via
  `.env`, see `.env.example`).

## Project layout
Strict POM separation: `tests/` holds **only** `.spec.js` files. Page classes and
supporting code live in their own top-level folders. There is intentionally no
`src/` directory — do not create one.

```
pages/                     # page objects — no spec logic here
  basePage.js              #   shared navigation + label-based field helpers
  moduleListPage.js        #   shared "searchable record list" behavior
  loginPage.js dashboardPage.js adminPage.js pimPage.js
fixtures/testFixtures.js   # orchestration: the fixture dependency chain
data/testData.xlsx         # data-driven source of truth (edit in Excel)
data/excelReader.js        # sync sheet reader
data/testData.js           # typed accessors over the sheets
config/environment.js      # single source of truth for env + route paths

tests/                     # specifications ONLY
  login/ admin/ pim/

scripts/generateTestData.js# regenerates data/testData.xlsx
docs/                      # TEST_PLAN.md, TEST_CASES.md
```

Specs live two levels deep (`tests/<module>/x.spec.js`), so they import support
code with `../../` — e.g. `require('../../fixtures/testFixtures')`. A spec never
imports a page class directly; fixtures construct those.

## Fixture dependency chain
Every page fixture declares `loginPage` explicitly, so each states its own
authentication prerequisite rather than inheriting it invisibly:

```
page -> loginPage -> dashboardPage -> adminPage
                                   -> pimPage
```

- `loginPage` — unauthenticated, already navigated to the login page. Root of
  the chain.
- `dashboardPage` — **depends on `loginPage`** and performs the login, so every
  module spec starts authenticated without repeating login steps.
- `adminPage` / `pimPage` — depend on **both `loginPage` and `dashboardPage`**,
  then navigate via the side menu.

Re-declaring `loginPage` in the module fixtures is free: Playwright
instantiates each fixture once per test and caches it, so all of them resolve
to the same `LoginPage` instance and only one login is ever performed.

Because a fixture parameter list is declarative, `fixtures/**` is linted with
`no-unused-vars: { args: 'none' }` — naming a dependency you never read is how a
fixture states a prerequisite, not a mistake to fix by faking usage.

Because `dashboardPage` authenticates, a spec that needs an *unauthenticated*
page must depend on `loginPage` only. Requesting `dashboardPage` in a negative
login test would log in before the test body runs.

## Conventions (must follow)
- **camelCase** for variables, functions and file names (`loginPage.js`,
  `fillUsername()`); classes stay PascalCase. Enforced by the `camelcase` rule
  in `eslint.config.js`.
- **Plain JavaScript, CommonJS** (`require`/`module.exports`) — no ESM.
- **Specs never contain raw selectors and never construct a page object.**
  Locators belong to a page class; instantiation belongs to a fixture.
- **Address OrangeHRM form fields by their visible label**, via
  `BasePage.inputByLabel()` / `dropdownByLabel()` / `selectDropdownOption()`.
  The inputs have no stable id or placeholder, so never hand-roll a
  `.oxd-input-group` traversal in a page class.
- **Put shared list behavior in `ModuleListPage`.** Admin and PIM are the same
  search-and-table widget; a new list module should extend it and add only its
  own filters.
- **Data-driven**: fixed data lives in `testData.xlsx`. To add a scenario, add a
  row (and its `testCaseId`) — do not add literals to a spec.
- **Traceability**: every test title is prefixed with its `TC_*` ID from
  `docs/TEST_CASES.md`. IDs must be unique across static and data-driven tests
  in the same module.

## Working with the Excel test data
- Sheets: `LoginNegative`, `LoginValidation`, `AdminUserSearch`,
  `AdminRoleFilter`, `PimEmployeeSearch`, `ExpectedColumns`, plus the key/value
  sheets `TestInputs` and `ExpectedMessages`.
- **No test data belongs in a spec.** Column contracts, filter values, filler
  inputs and expected copy all live in the workbook; a spec holds only its
  title, the flow and the assertions. If you are about to type a quoted value
  into a spec, add it to a sheet instead.
- `ExpectedColumns` stores each module's columns as one comma-separated cell so
  it stays editable in Excel; `data/testData.js` splits it back into an array.
- Numeric columns (e.g. `expectedMessageCount`) come back as numbers and
  text columns as strings — keep ids like `999999999` authored as JS strings in
  the generator so `fill()` receives a string.
- Read synchronously via `data/excelReader.js` — Playwright collects tests
  synchronously, so data-driven `test()` generation cannot await an async read.
  This is why the project uses SheetJS rather than the async-only ExcelJS.
- SheetJS is installed from the official CDN tarball
  (`https://cdn.sheetjs.com/...`), not from npm — the npm-hosted `xlsx@0.18.5`
  carries prototype-pollution and ReDoS advisories.
- The workbook is a binary file and diffs poorly, so the authoring source is
  `scripts/generateTestData.js`. Edit that and run `npm run data:generate`, or
  edit the workbook directly in Excel and mirror the change back into the script.

## Adding a new test
1. Add the case to `docs/TEST_CASES.md` with a unique ID.
2. If a new page is involved, add `pages/<name>Page.js` (extend
   `ModuleListPage` for a list screen, otherwise `BasePage`), then register a
   fixture in `fixtures/testFixtures.js` declaring its prerequisite.
3. Add data rows to `scripts/generateTestData.js` and run `npm run data:generate`.
4. Write the spec in `tests/<module>/`, importing `test`/`expect` from
   `../../fixtures/testFixtures`.
5. Run `npm run lint && npm test`.

## Commands
- `npm test` / `test:headed` / `test:ui` / `test:debug`
- `npm run test:login` / `test:admin` / `test:pim`
- `npm run data:generate` — rebuild the workbook
- `npm run report` — open the last HTML report
- `npm run codegen` — record selectors against the login page; pass a route name
  to start elsewhere (`npm run codegen -- admin`), or `-- --dry-run` to print
  the target URL. Use this rather than `npx playwright codegen <url>` so the
  target follows `BASE_URL` instead of being pinned to the public demo.

## Playwright CLI & MCP agent
`@playwright/test` and `@playwright/mcp` are local devDependencies; always
invoke the CLI via `npx playwright <command>` so the pinned version is used.
`.mcp.json` registers a Playwright MCP server, letting an MCP-enabled agent
drive a real browser to confirm selectors before writing a page object. The
generator agent uses a *seed file* to set up a page; if one is needed it will be
created automatically, so no placeholder spec is kept in the repo.

## Gotchas specific to this app
- The login error banner (`.oxd-alert-content-text`) reads exactly
  `"Invalid credentials"`.
- Required-field messages (`.oxd-input-field-error-message`) render
  **asynchronously**. Assert with a retrying assertion —
  `expect(locator).toHaveCount(n)` — never a one-shot `.count()`. An empty form
  yields **two** messages.
- **Search results refresh asynchronously and the previous result set stays
  visible in the meantime**, so "rows are visible" can pass against stale data.
  `ModuleListPage.search()`/`reset()` call `waitForResults()` for this reason;
  for assertions derived from row content, also use `expect.poll`.
- The topbar breadcrumb renders **two** `h6` elements — use
  `.oxd-topbar-header-breadcrumb-module` and `-level`, not
  `.oxd-topbar-header-breadcrumb h6` (strict-mode violation on Admin).
- Table headers include the sort control's "Ascending"/"Descending" text in
  their text content; `getColumnHeaderTexts()` strips it.
- The login branding image is in the DOM before it decodes, so `toBeVisible()`
  is flaky on it. Use `LoginPage.isLogoLoaded()`.
- After a successful login, wait for the URL to contain `routes.dashboard`
  before asserting on dashboard content.

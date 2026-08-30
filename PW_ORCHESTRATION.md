# PW Orchestration — OrangeHRM Automation

Playwright + JavaScript end-to-end test framework for the OrangeHRM demo
application, built with a Page Object Model, an orchestrated fixture dependency
chain, and Excel-driven test data.

- **App under test:** https://opensource-demo.orangehrmlive.com
- **Modules covered:** Login, Admin › User Management, PIM › Employee List
- **Test plan:** [docs/TEST_PLAN.md](docs/TEST_PLAN.md)
- **Test cases:** [docs/TEST_CASES.md](docs/TEST_CASES.md)
- **Framework conventions:** [.claude/skills/orangehrm-login-automation/SKILL.md](.claude/skills/orangehrm-login-automation/SKILL.md)

## Setup
```bash
npm install
npx playwright install
cp .env.example .env   # adjust credentials/URL if needed
```

## Run tests
```bash
npm test              # all modules, all browsers, headless
npm run test:login    # login suite only
npm run test:admin    # admin suite only
npm run test:pim      # pim suite only
npm run test:headed   # headed mode
npm run test:ui       # Playwright UI mode
npm run report        # open the last HTML report
```

Run a single case by its ID:
```bash
npx playwright test --project=chromium -g "TC_ADMIN_06"
```

## Quality checks
```bash
npm run lint
npm run format
```

## Project structure
Strict Page Object Model separation: `tests/` contains **only** specifications.
Page classes and all supporting code live in their own top-level folders.

```
pages/                      # page objects and locators — no spec logic
  basePage.js               #   navigation + label-based field helpers
  moduleListPage.js         #   shared search/table behavior for list screens
  loginPage.js  dashboardPage.js  adminPage.js  pimPage.js
fixtures/testFixtures.js    # orchestration — the fixture dependency chain
data/
  testData.xlsx             # data-driven test data (edit in Excel)
  excelReader.js            # synchronous sheet reader
  testData.js               # accessors over the sheets
config/environment.js       # single source of truth for env vars + route paths

tests/                      # specifications ONLY — no locators, no page classes
  login/login.spec.js
  admin/adminUserManagement.spec.js
  pim/pimEmployeeList.spec.js

scripts/generateTestData.js # regenerates data/testData.xlsx
docs/                       # TEST_PLAN.md, TEST_CASES.md
```

A spec imports only `test`/`expect` from `fixtures/`, its data from `data/`, and
route paths from `config/`. It never imports a page class directly — fixtures
construct those.

## Fixture dependency chain
Every page fixture declares `loginPage` explicitly, so each one states its own
authentication prerequisite rather than inheriting it invisibly through another
fixture:

```
page -> loginPage -> dashboardPage -> adminPage
                                   -> pimPage
```

`dashboardPage` consumes `loginPage` to perform the login; `adminPage` and
`pimPage` re-declare it so the requirement is visible at their own definition.
Playwright instantiates each fixture once per test and caches it, so
re-declaring `loginPage` costs nothing and never logs in twice — verified by
counting auth requests during an Admin test.

A spec therefore asks only for the deepest page object it needs, and never
constructs a page object itself.

## Test data (Excel)
`data/testData.xlsx` is the data-driven source of truth. Each sheet drives
a scenario group and **one test is generated per row**, with the row's
`testCaseId` becoming the test title prefix.

| Sheet | Drives |
|---|---|
| `LoginNegative` | Negative login scenarios |
| `LoginValidation` | Required-field cases + their expected message count |
| `AdminUserSearch` | Admin username-search scenarios |
| `AdminRoleFilter` | Admin user-role filtering (one row per role) |
| `PimEmployeeSearch` | PIM employee-search scenarios |
| `ExpectedColumns` | Each module's table column contract |
| `TestInputs` | Throwaway input values (key/value) |
| `ExpectedMessages` | Shared expected UI copy (key/value) |

No test data is hard-coded in a spec: column contracts, filter values, filler
inputs and expected copy all come from the workbook. A spec contains only its
title, the flow, and the assertions. Adding a role to `AdminRoleFilter` or a
row to `LoginValidation` adds a fully traceable test with no code change.

A binary `.xlsx` diffs poorly in git, so the authoring source is
`scripts/generateTestData.js`:
```bash
npm run data:generate
```
Edit that script (or the workbook directly in Excel) to add scenarios — no spec
changes required.

Valid login credentials are the one exception: they come from `.env` via
`config/environment.js`, so real credentials are never committed.

## Configuration
`config/environment.js` is the **single source of truth** for `BASE_URL` and
every route path. It is the only file that reads `process.env.BASE_URL` or
defines the fallback; everything else derives from it:

| Consumer | How it gets the URL |
|---|---|
| `playwright.config.js` | imports `environment.baseUrl` → `use.baseURL` |
| Page objects | `urlFor('login')`, `urlFor('admin')`, … |
| `npm run codegen` | `scripts/codegen.js` calls `urlFor(<route>)` |

So `BASE_URL=https://staging.example.com npm test` (or `npm run codegen`)
repoints the whole suite, with no second place to update.

Route paths live in the same file's `routes` map, so a module's URL is also
defined once and referenced by name rather than repeated as a string.

## Playwright CLI & MCP agent
- **CLI:** `@playwright/test` is a local devDependency — run it via
  `npx playwright <command>` so the pinned version is used.
- **MCP agent:** registered in `.mcp.json`, letting an MCP-enabled client drive
  a real browser against the app to confirm selectors before writing a page
  object.

## CI
`.github/workflows/playwright.yml` runs the full suite on every push/PR to
`main` and uploads the HTML report as an artifact.

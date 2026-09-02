# PW Orchestration — OrangeHRM Automation

Playwright + JavaScript end-to-end test framework for the OrangeHRM demo
application, built with a Page Object Model, an orchestrated fixture dependency
chain, and Excel-driven test data.

- **App under test:** https://opensource-demo.orangehrmlive.com
- **Modules covered:** Login, Admin › User Management, PIM › Employee List
- **Credentials:** default to the public demo's `Admin` / `admin123`, overridable
  via `.env` (see `.env.example`) — never hard-coded in a spec
- **Test plan:** [docs/TEST_PLAN.md](docs/TEST_PLAN.md)
- **Test cases:** [docs/TEST_CASES.md](docs/TEST_CASES.md)
- **Coding standards:** [.claude/skills/clean-code-standards/SKILL.md](.claude/skills/clean-code-standards/SKILL.md)
  — Clean Code, camelCase and DRY rules for writing/refactoring code here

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
npm run test:debug    # Playwright inspector
npm run report        # open the last HTML report
```

Run a single case by its ID:
```bash
npx playwright test --project=chromium -g "TC_ADMIN_06"
```

## Other commands
```bash
npm run lint                  # eslint
npm run lint:fix
npm run format                # prettier
npm run data:generate         # rebuild data/testData.xlsx
npm run codegen               # record selectors against the login page
npm run codegen -- admin      # ...or any route name from config/environment.js
npm run codegen -- --dry-run  # print the target URL without launching
```

Use `npm run codegen` rather than `npx playwright codegen <url>` so the target
follows `BASE_URL` instead of being pinned to the public demo.

## Project structure
Strict Page Object Model separation: `tests/` contains **only** specifications.
Page classes and all supporting code live in their own top-level folders. There
is intentionally **no `src/` directory** — do not create one.

```
pages/                      # page objects and locators — no spec logic
  basePage.js               #   navigation + label-based field helpers
  moduleListPage.js         #   shared search/table behavior for list screens
  loginPage.js  dashboardPage.js  adminPage.js  pimPage.js
fixtures/testFixtures.js    # orchestration — the fixture dependency chain
data/
  testData.xlsx             # data-driven test data (the file tests read)
  testData.md               # generated readable mirror of the workbook
  excelReader.js            # synchronous sheet reader
  testData.js               # accessors over the sheets
config/environment.js       # single source of truth for env vars + route paths

tests/                      # specifications ONLY — no locators, no page classes
  login/login.spec.js
  admin/adminUserManagement.spec.js
  pim/pimEmployeeList.spec.js

scripts/generateTestData.js # regenerates data/testData.xlsx
scripts/codegen.js          # BASE_URL-aware codegen launcher
docs/                       # TEST_PLAN.md, TEST_CASES.md
```

Specs live two levels deep (`tests/<module>/x.spec.js`), so they import support
code with `../../` — e.g. `require('../../fixtures/testFixtures')`. A spec
imports only `test`/`expect` from `fixtures/`, its data from `data/`, and route
paths from `config/`. It never imports a page class directly — fixtures
construct those.

## Fixture dependency chain
Every page fixture declares `loginPage` explicitly, so each one states its own
authentication prerequisite rather than inheriting it invisibly through another
fixture:

```
page -> loginPage -> dashboardPage -> adminPage
                                   -> pimPage
```

- `loginPage` — unauthenticated, already navigated to the login page. Root of
  the chain.
- `dashboardPage` — consumes `loginPage` and performs the login, so every module
  spec starts authenticated without repeating login steps.
- `adminPage` / `pimPage` — declare **both** `loginPage` and `dashboardPage`,
  then navigate via the side menu.

Playwright instantiates each fixture once per test and caches it, so
re-declaring `loginPage` costs nothing and never logs in twice — verified by
counting auth requests during an Admin test.

Because a fixture parameter list is declarative, `fixtures/**` is linted with
`no-unused-vars: { args: 'none' }`: naming a dependency you never read is how a
fixture states a prerequisite, not a mistake to work around.

Because `dashboardPage` authenticates, a spec that needs an *unauthenticated*
page must depend on `loginPage` only. Requesting `dashboardPage` in a negative
login test would log in before the test body runs.

## Test data (Excel)
`data/testData.xlsx` is the data-driven source of truth. Each sheet drives a
scenario group and **one test is generated per row**, with the row's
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
inputs and expected copy all come from the workbook. Adding a role to
`AdminRoleFilter` or a row to `LoginValidation` adds a fully traceable test with
no code change.

### Reading it without Excel
A `.xlsx` is a binary zip — an editor cannot display it and git cannot diff it.
So `npm run data:generate` also writes **[`data/testData.md`](data/testData.md)**,
a Markdown mirror of every sheet. Read or review that; the workbook stays the
file the tests load. (To view the `.xlsx` itself in VS Code you need a
spreadsheet-viewer extension.)

Opened in Excel, the workbook has a frozen bold header row, sized columns,
filters, zebra striping and a leading **README** sheet explaining that it is
generated.

**Mechanics worth knowing:**
- **Writing uses ExcelJS; reading uses SheetJS.** The two libraries are split on
  purpose. The reader must be **synchronous** — Playwright collects tests
  synchronously, so data-driven `test()` generation cannot await an async read,
  and ExcelJS is async-only. The writer is a standalone script where async is
  fine, and ExcelJS can style cells whereas SheetJS's community build cannot.
- SheetJS is installed from the official CDN tarball (`https://cdn.sheetjs.com/…`),
  not from npm: the npm-hosted `xlsx@0.18.5` carries prototype-pollution and
  ReDoS advisories.
- ExcelJS pins a `uuid` release affected by GHSA-w5hq-g745-h8pq, so
  `package.json` carries an `overrides` entry forcing `uuid@^11.1.1`. That keeps
  `npm audit` at zero findings — check it still does if you bump ExcelJS.
- `ExpectedColumns` stores each module's columns as one comma-separated cell so
  it stays editable in Excel; `data/testData.js` splits it back into an array.
- Numeric cells come back as numbers (`expectedMessageCount`) and text cells as
  strings — author ids like `999999999` as JS strings in the generator so
  `fill()` receives a string.
- A binary `.xlsx` diffs poorly in git, so the authoring source is
  `scripts/generateTestData.js`. Edit that and run `npm run data:generate`, or
  edit the workbook in Excel and mirror the change back into the script.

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

## Project conventions
- **Specs never contain raw selectors and never construct a page object.**
  Locators belong to a page class; instantiation belongs to a fixture.
- **Address OrangeHRM form fields by their visible label**, via
  `BasePage.inputByLabel()` / `dropdownByLabel()` / `selectDropdownOption()`.
  The inputs have no stable id or placeholder, so never hand-roll a
  `.oxd-input-group` traversal in a page class.
- **Put shared list behavior in `ModuleListPage`.** Admin and PIM are the same
  search-and-table widget; a new list module extends it and adds only its own
  filters.
- **Traceability:** every test title is prefixed with its `TC_*` ID from
  [docs/TEST_CASES.md](docs/TEST_CASES.md). IDs must be unique across static and
  data-driven tests in the same module.
- For naming, Clean Code and DRY rules, see the
  [coding standards skill](.claude/skills/clean-code-standards/SKILL.md).

## Adding a new test
1. Add the case to [docs/TEST_CASES.md](docs/TEST_CASES.md) with a unique ID.
2. If a new page is involved, add `pages/<name>Page.js` (extend `ModuleListPage`
   for a list screen, otherwise `BasePage`), then register a fixture in
   `fixtures/testFixtures.js` declaring its prerequisite.
3. Add data rows to `scripts/generateTestData.js` and run `npm run data:generate`.
4. Write the spec in `tests/<module>/`, importing `test`/`expect` from
   `../../fixtures/testFixtures`.
5. Run `npm run lint && npm test`.

## App-specific gotchas
- The login error banner (`.oxd-alert-content-text`) reads exactly
  `"Invalid credentials"`.
- Required-field messages (`.oxd-input-field-error-message`) render
  **asynchronously**. Assert with a retrying assertion —
  `expect(locator).toHaveCount(n)` — never a one-shot `.count()`. An empty form
  yields **two** messages.
- **Search results refresh asynchronously and the previous result set stays
  visible in the meantime**, so "rows are visible" can pass against stale data.
  `ModuleListPage.search()`/`reset()` call `waitForResults()` for this reason;
  for assertions derived from row content or the record-count banner, also use
  `expect.poll`.
- The "(N) Records Found" banner renders **after** the rows, so read it through
  `expect.poll`, never with a single `getReportedRecordCount()` call.
- The topbar breadcrumb renders **two** `h6` elements — use
  `.oxd-topbar-header-breadcrumb-module` and `-level`, not
  `.oxd-topbar-header-breadcrumb h6` (strict-mode violation on Admin).
- Table headers include the sort control's "Ascending"/"Descending" text in
  their text content; `getColumnHeaderTexts()` strips it.
- The login branding image is in the DOM before it decodes, so `toBeVisible()`
  is flaky on it. Use `LoginPage.isLogoLoaded()`.
- After a successful login, wait for the URL to contain `routes.dashboard`
  before asserting on dashboard content.

## Playwright CLI & MCP agent
- **CLI:** `@playwright/test` and `@playwright/mcp` are local devDependencies —
  always invoke the CLI via `npx playwright <command>` so the pinned version is
  used.
- **MCP agent:** `.mcp.json` registers a Playwright MCP server, letting an
  MCP-enabled client drive a real browser against the app to confirm selectors
  before writing a page object. The generator agent uses a *seed file* to set up
  a page; it is created automatically when needed, so no placeholder spec is
  kept in the repo.

## CI
`.github/workflows/playwright.yml` runs the full suite on every push/PR to
`main` and uploads the HTML report as an artifact.

# PW Orchestration — OrangeHRM Login Automation

Playwright + JavaScript end-to-end test framework for the OrangeHRM demo
application's login flow, built with a Page Object Model, orchestrated
fixtures, and data-driven JSON test data.

- **App under test:** https://opensource-demo.orangehrmlive.com/web/index.php/auth/login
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
npm test              # all browsers, headless
npm run test:headed   # headed mode
npm run test:ui       # Playwright UI mode
npm run test:login    # login suite only
npm run report        # open the last HTML report
```

## Quality checks
```bash
npm run lint
npm run format
```

## Project structure
```
tests/
  config/environment.js   # environment configuration (base URL, credentials)
  data/loginData.json     # data-driven test data (negative creds, expected copy)
  data/loginData.js       # merges loginData.json with env-sourced valid credentials
  pages/                  # Page Object Model classes (basePage, loginPage, dashboardPage)
  fixtures/testFixtures.js# orchestration: wires page objects into `test`
  login/login.spec.js     # automated login test suite (TC_LOGIN_01..11)
docs/
  TEST_PLAN.md
  TEST_CASES.md
.mcp.json                 # Playwright MCP agent registration
```

## Playwright CLI & MCP agent
- **CLI:** `@playwright/test` is a local devDependency; run it via `npx playwright <command>`
  (e.g. `npx playwright --version`, `npx playwright codegen <url>`).
- **MCP agent:** `@playwright/mcp` is installed as a local devDependency and registered in
  `.mcp.json`, so MCP-capable clients (like this one) can drive a real browser against the
  app for exploration/debugging. Run it standalone with `npm run mcp` if needed.

## CI
GitHub Actions workflow at `.github/workflows/playwright.yml` runs the full suite
on every push/PR to `main`/`master` and uploads the HTML report as an artifact.

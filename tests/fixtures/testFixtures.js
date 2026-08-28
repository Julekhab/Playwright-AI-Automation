const base = require('@playwright/test');
const { LoginPage } = require('../pages/loginPage');
const { DashboardPage } = require('../pages/dashboardPage');

/**
 * Orchestration layer: extends Playwright's base test with pre-wired page
 * objects so specs never instantiate pages themselves. This is the single
 * place that wires the page-object graph together (DRY, single source of
 * truth for how pages are constructed).
 */
const test = base.test.extend({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await use(loginPage);
  },

  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
});

module.exports = { test, expect: base.expect };

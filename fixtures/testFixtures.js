const base = require('@playwright/test');
const { LoginPage } = require('../pages/loginPage');
const { DashboardPage } = require('../pages/dashboardPage');
const { AdminPage } = require('../pages/adminPage');
const { PimPage } = require('../pages/pimPage');
const { validCredentials } = require('../data/testData');
const { routes } = require('../config/environment');

/**
 * Orchestration layer.
 *
 * Every page fixture declares `loginPage` explicitly, so each one states its
 * own authentication prerequisite instead of inheriting it invisibly through
 * another fixture:
 *
 *   page -> loginPage -> dashboardPage -> adminPage
 *                                      -> pimPage
 *
 * `dashboardPage` consumes `loginPage` to perform the authentication; the
 * module fixtures re-declare it so the requirement is visible at their own
 * definition. Playwright instantiates each fixture once per test and caches it,
 * so re-declaring `loginPage` costs nothing and never logs in twice — it
 * resolves to the same instance `dashboardPage` already used.
 *
 * A spec therefore declares only the deepest page it needs, and never
 * constructs a page object itself.
 */
const test = base.test.extend({
  /** Unauthenticated login page, already navigated. Root of the chain. */
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await use(loginPage);
  },

  /** Authenticated dashboard — depends on loginPage and performs the login. */
  dashboardPage: async ({ page, loginPage }, use) => {
    await loginPage.login(validCredentials);
    await loginPage.waitForUrlContains(routes.dashboard);
    await use(new DashboardPage(page));
  },

  /** Admin > User Management. Requires an authenticated session (loginPage). */
  adminPage: async ({ page, loginPage, dashboardPage }, use) => {
    await dashboardPage.openModule('Admin');
    const adminPage = new AdminPage(page);
    await adminPage.waitForUrlContains(routes.admin);
    await use(adminPage);
  },

  /** PIM > Employee List. Requires an authenticated session (loginPage). */
  pimPage: async ({ page, loginPage, dashboardPage }, use) => {
    await dashboardPage.openModule('PIM');
    const pimPage = new PimPage(page);
    await pimPage.waitForUrlContains(routes.pim);
    await use(pimPage);
  },
});

module.exports = { test, expect: base.expect };

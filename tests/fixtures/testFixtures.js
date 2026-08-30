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
 * Fixtures form an explicit prerequisite chain, so a spec only has to declare
 * the deepest page it needs and Playwright resolves everything above it:
 *
 *   page -> loginPage -> dashboardPage -> adminPage
 *                                      -> pimPage
 *
 * `dashboardPage` depends on `loginPage` and performs the authentication, so
 * every module spec starts from a logged-in session without repeating the
 * login steps. Specs never construct a page object themselves.
 */
const test = base.test.extend({
  /** Unauthenticated login page, already navigated. */
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await use(loginPage);
  },

  /** Authenticated dashboard — depends on loginPage to satisfy its prerequisite. */
  dashboardPage: async ({ page, loginPage }, use) => {
    await loginPage.login(validCredentials);
    await loginPage.waitForUrlContains(routes.dashboard);
    await use(new DashboardPage(page));
  },

  /** Admin > User Management, reached through the authenticated dashboard. */
  adminPage: async ({ page, dashboardPage }, use) => {
    await dashboardPage.openModule('Admin');
    const adminPage = new AdminPage(page);
    await adminPage.waitForUrlContains(routes.admin);
    await use(adminPage);
  },

  /** PIM > Employee List, reached through the authenticated dashboard. */
  pimPage: async ({ page, dashboardPage }, use) => {
    await dashboardPage.openModule('PIM');
    const pimPage = new PimPage(page);
    await pimPage.waitForUrlContains(routes.pim);
    await use(pimPage);
  },
});

module.exports = { test, expect: base.expect };

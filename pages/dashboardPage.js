const { BasePage } = require('./basePage');

/**
 * Page object for the dashboard, plus the left-hand module menu that is the
 * entry point to every other module.
 */
class DashboardPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.dashboardHeading = page.getByRole('heading', { name: 'Dashboard' });
    this.userDropdown = page.locator('.oxd-userdropdown-tab');
    this.sideMenu = page.locator('.oxd-main-menu');
    this.sideMenuItems = page.locator('.oxd-main-menu-item');
  }

  /** Left-hand menu link for a module, e.g. "Admin" or "PIM". */
  moduleLink(moduleName) {
    return this.page.getByRole('link', { name: moduleName, exact: true });
  }

  /** Navigates to a module via the side menu. */
  async openModule(moduleName) {
    await this.moduleLink(moduleName).click();
  }

  async getModuleNames() {
    const names = await this.sideMenuItems.allTextContents();
    return names.map((name) => name.trim()).filter(Boolean);
  }

  async logout() {
    await this.userDropdown.click();
    await this.page.getByText('Logout').click();
  }
}

module.exports = { DashboardPage };

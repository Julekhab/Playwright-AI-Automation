const { BasePage } = require('./basePage');

/**
 * Page object for the OrangeHRM dashboard page, used to confirm a
 * successful login.
 */
class DashboardPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.dashboardHeading = page.getByRole('heading', { name: 'Dashboard' });
    this.userDropdown = page.locator('.oxd-userdropdown-tab');
  }

  async logout() {
    await this.userDropdown.click();
    await this.page.getByText('Logout').click();
  }
}

module.exports = { DashboardPage };

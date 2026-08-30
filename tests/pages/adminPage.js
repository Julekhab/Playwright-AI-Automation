const { ModuleListPage } = require('./moduleListPage');

/**
 * Page object for Admin > User Management > System Users.
 */
class AdminPage extends ModuleListPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page, { heading: 'Admin' });

    this.usernameFilter = this.inputByLabel('Username');
    this.addButton = page.getByRole('button', { name: 'Add' });
    this.userRoleColumnCells = page.locator('.oxd-table-card .oxd-table-cell:nth-child(3)');
    this.usernameColumnCells = page.locator('.oxd-table-card .oxd-table-cell:nth-child(2)');
  }

  async filterByUsername(username) {
    await this.usernameFilter.fill(username);
  }

  async filterByUserRole(role) {
    await this.selectDropdownOption('User Role', role);
  }

  async searchByUsername(username) {
    await this.filterByUsername(username);
    await this.search();
  }

  async getUsernameColumnTexts() {
    const texts = await this.usernameColumnCells.allTextContents();
    return texts.map((text) => text.trim());
  }

  async getUserRoleColumnTexts() {
    const texts = await this.userRoleColumnCells.allTextContents();
    return texts.map((text) => text.trim());
  }
}

module.exports = { AdminPage };

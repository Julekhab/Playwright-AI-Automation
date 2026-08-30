const { ModuleListPage } = require('./moduleListPage');

/**
 * Page object for PIM > Employee List.
 */
class PimPage extends ModuleListPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page, { heading: 'PIM' });

    this.employeeIdFilter = this.inputByLabel('Employee Id');
    this.employeeNameFilter = this.fieldByLabel('Employee Name').getByPlaceholder(
      'Type for hints...'
    );
    this.addEmployeeButton = page.getByRole('button', { name: 'Add' });
  }

  async filterByEmployeeId(employeeId) {
    await this.employeeIdFilter.fill(employeeId);
  }

  async filterByEmploymentStatus(status) {
    await this.selectDropdownOption('Employment Status', status);
  }

  async searchByEmployeeId(employeeId) {
    await this.filterByEmployeeId(employeeId);
    await this.search();
  }
}

module.exports = { PimPage };

const { BasePage } = require('./basePage');

/**
 * Shared page object for OrangeHRM's "searchable record list" screens.
 *
 * Admin > User Management and PIM > Employee List are the same widget with
 * different filters, so the heading, search/reset controls, results table and
 * record-count parsing live here once and each module page adds only its own
 * filter fields.
 */
class ModuleListPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {{ heading: string }} options
   */
  constructor(page, { heading }) {
    super(page);
    this.heading = heading;

    // The breadcrumb renders two h6 elements (module + level, e.g.
    // "Admin" / "User Management"), so each is addressed by its own class.
    this.topbarHeading = page.locator('.oxd-topbar-header-breadcrumb-module');
    this.topbarSubHeading = page.locator('.oxd-topbar-header-breadcrumb-level');
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.resetButton = page.getByRole('button', { name: 'Reset' });
    this.tableRows = page.locator('.oxd-table-card');
    this.tableHeaders = page.locator('.oxd-table-header .oxd-table-th');
    // OrangeHRM renders "No Records Found" both as a toast and in the table
    // body, so scope to the first match to stay out of strict-mode violations.
    this.noRecordsMessage = page.getByText('No Records Found').first();
    this.recordsFoundText = page.locator('span').filter({ hasText: /\(\d+\) Records? Found/ });
  }

  async search() {
    await this.searchButton.click();
    await this.waitForResults();
  }

  async reset() {
    await this.resetButton.click();
    await this.waitForResults();
  }

  /**
   * Waits out the results refresh. Without this a search assertion can run
   * against the *previous* result set, which still satisfies "rows are
   * visible" and silently passes against stale data.
   */
  async waitForResults() {
    const spinner = this.page.locator('.oxd-loading-spinner').first();

    try {
      await spinner.waitFor({ state: 'visible', timeout: 3000 });
    } catch {
      // The fetch resolved before the spinner rendered — nothing to wait out.
    }

    await spinner.waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {
      // Spinner already gone; the assertions that follow are retrying anyway.
    });
  }

  /**
   * Number reported by the "(N) Records Found" banner, or 0 when the banner is
   * absent (which is how OrangeHRM renders an empty result set).
   */
  async getReportedRecordCount() {
    if ((await this.recordsFoundText.count()) === 0) {
      return 0;
    }
    const text = await this.recordsFoundText.first().textContent();
    const match = (text || '').match(/\((\d+)\)/);
    return match ? Number(match[1]) : 0;
  }

  /**
   * Visible column labels. Each header also contains a sort control whose
   * "Ascending"/"Descending" labels are part of its text content, so they are
   * stripped to leave just the column name.
   */
  async getColumnHeaderTexts() {
    const texts = await this.tableHeaders.allTextContents();
    return texts
      .map((text) => text.replace(/Ascending|Descending/g, '').trim())
      .filter(Boolean);
  }
}

module.exports = { ModuleListPage };

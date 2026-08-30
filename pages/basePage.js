/**
 * Behavior shared by every page object: navigation, generic waits, and the
 * OrangeHRM form-field helpers. OrangeHRM inputs have no stable id/placeholder,
 * so fields are addressed through their visible label — keeping that lookup
 * here means no page object has to repeat the DOM structure.
 */
class BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
  }

  async goto(url) {
    await this.page.goto(url);
  }

  async getCurrentUrl() {
    return this.page.url();
  }

  async getTitle() {
    return this.page.title();
  }

  async waitForUrlContains(fragment) {
    await this.page.waitForURL((url) => url.toString().includes(fragment));
  }

  /** The `.oxd-input-group` wrapper that contains the given label. */
  fieldByLabel(labelText) {
    return this.page
      .locator('.oxd-input-group')
      .filter({ has: this.page.getByText(labelText, { exact: true }) });
  }

  /** The text input belonging to the given label. */
  inputByLabel(labelText) {
    return this.fieldByLabel(labelText).locator('input');
  }

  /** The dropdown trigger belonging to the given label. */
  dropdownByLabel(labelText) {
    return this.fieldByLabel(labelText).locator('.oxd-select-text');
  }

  /** Opens the labelled dropdown and picks an option by its visible text. */
  async selectDropdownOption(labelText, optionText) {
    await this.dropdownByLabel(labelText).click();
    await this.page.getByRole('option', { name: optionText, exact: true }).click();
  }
}

module.exports = { BasePage };

/**
 * BasePage holds behavior shared by every page object (navigation, generic
 * waits) so individual pages stay DRY and only define what is unique to them.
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
}

module.exports = { BasePage };

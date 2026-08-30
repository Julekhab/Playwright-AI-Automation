const { BasePage } = require('./basePage');
const { urlFor } = require('../config/environment');

/**
 * Page object for the OrangeHRM login page.
 */
class LoginPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.usernameInput = page.getByPlaceholder('Username');
    this.passwordInput = page.getByPlaceholder('Password');
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.errorAlert = page.locator('.oxd-alert-content-text');
    this.requiredFieldMessages = page.locator('.oxd-input-field-error-message');
    this.forgotPasswordLink = page.getByText('Forgot your password?');
    this.orangehrmLogo = page.locator('.orangehrm-login-branding img');
  }

  async open() {
    await this.goto(urlFor('login'));
  }

  async fillUsername(username) {
    await this.usernameInput.fill(username);
  }

  async fillPassword(password) {
    await this.passwordInput.fill(password);
  }

  async submit() {
    await this.loginButton.click();
  }

  /** @param {{ username: string, password: string }} credentials */
  async login(credentials) {
    await this.fillUsername(credentials.username);
    await this.fillPassword(credentials.password);
    await this.submit();
  }

  async getErrorMessage() {
    const text = await this.errorAlert.textContent();
    return (text || '').trim();
  }

  async getPasswordInputType() {
    return this.passwordInput.getAttribute('type');
  }

  /**
   * True once the branding image has actually loaded. `toBeVisible()` is not
   * reliable here: the element is in the DOM immediately but has a zero-size
   * box until the image decodes, which reads as hidden.
   */
  async isLogoLoaded() {
    return this.orangehrmLogo.evaluate((img) => img.complete && img.naturalWidth > 0);
  }
}

module.exports = { LoginPage };

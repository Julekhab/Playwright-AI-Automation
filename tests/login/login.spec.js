const { test, expect } = require('../fixtures/testFixtures');
const {
  validCredentials,
  invalidCredentials,
  lockedOrUnknownCredentials,
  injectionCredentials,
  expectedMessages,
} = require('../data/loginData');
const { environment } = require('../config/environment');

test.describe('OrangeHRM Login', () => {
  test('TC_LOGIN_01 - login page renders all required elements', async ({ loginPage }) => {
    await expect(loginPage.orangehrmLogo).toBeVisible();
    await expect(loginPage.usernameInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.loginButton).toBeVisible();
    await expect(loginPage.forgotPasswordLink).toBeVisible();
  });

  test('TC_LOGIN_02 - successful login with valid credentials', async ({
    loginPage,
    dashboardPage,
  }) => {
    await loginPage.login(validCredentials);

    await loginPage.waitForUrlContains(environment.dashboardPath);
    await expect(dashboardPage.dashboardHeading).toBeVisible();
    await expect(dashboardPage.userDropdown).toBeVisible();
  });

  test('TC_LOGIN_03 - login fails with invalid username and invalid password', async ({
    loginPage,
  }) => {
    await loginPage.login(invalidCredentials);

    await expect(loginPage.errorAlert).toBeVisible();
    expect(await loginPage.getErrorMessage()).toBe(expectedMessages.invalidCredentials);
    expect(await loginPage.getCurrentUrl()).toContain(environment.loginPath);
  });

  test('TC_LOGIN_04 - login fails with valid username and invalid password', async ({
    loginPage,
  }) => {
    await loginPage.login(lockedOrUnknownCredentials);

    await expect(loginPage.errorAlert).toBeVisible();
    expect(await loginPage.getErrorMessage()).toBe(expectedMessages.invalidCredentials);
    expect(await loginPage.getCurrentUrl()).toContain(environment.loginPath);
  });

  test('TC_LOGIN_05 - validation error when username is empty', async ({ loginPage }) => {
    await loginPage.fillPassword(validCredentials.password);
    await loginPage.submit();

    await expect(loginPage.requiredFieldMessagesLocator()).toHaveCount(1);
    expect(await loginPage.getCurrentUrl()).toContain(environment.loginPath);
  });

  test('TC_LOGIN_06 - validation error when password is empty', async ({ loginPage }) => {
    await loginPage.fillUsername(validCredentials.username);
    await loginPage.submit();

    await expect(loginPage.requiredFieldMessagesLocator()).toHaveCount(1);
    expect(await loginPage.getCurrentUrl()).toContain(environment.loginPath);
  });

  test('TC_LOGIN_07 - validation error when both fields are empty', async ({ loginPage }) => {
    await loginPage.submit();

    await expect(loginPage.requiredFieldMessagesLocator()).toHaveCount(2);
    expect(await loginPage.getCurrentUrl()).toContain(environment.loginPath);
  });

  test('TC_LOGIN_08 - password field masks input', async ({ loginPage }) => {
    await loginPage.fillPassword('anyValue123');

    expect(await loginPage.getPasswordInputType()).toBe('password');
  });

  test('TC_LOGIN_09 - forgot password link navigates to reset page', async ({ loginPage }) => {
    await loginPage.forgotPasswordLink.click();

    await loginPage.waitForUrlContains('requestPasswordResetCode');
    expect(await loginPage.getCurrentUrl()).toContain('requestPasswordResetCode');
  });

  test('TC_LOGIN_10 - logout returns user to the login page', async ({
    loginPage,
    dashboardPage,
  }) => {
    await loginPage.login(validCredentials);
    await loginPage.waitForUrlContains(environment.dashboardPath);

    await dashboardPage.logout();

    await loginPage.waitForUrlContains(environment.loginPath);
    await expect(loginPage.loginButton).toBeVisible();
  });

  test('TC_LOGIN_11 - rejects basic injection-style input', async ({ loginPage }) => {
    await loginPage.login(injectionCredentials);

    await expect(loginPage.errorAlert).toBeVisible();
    expect(await loginPage.getErrorMessage()).toBe(expectedMessages.invalidCredentials);
    expect(await loginPage.getCurrentUrl()).toContain(environment.loginPath);
  });
});

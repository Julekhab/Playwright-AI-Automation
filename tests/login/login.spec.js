const { test, expect } = require('../../fixtures/testFixtures');
const { invalidLoginScenarios, expectedMessages } = require('../../data/testData');
const { routes } = require('../../config/environment');

test.describe('OrangeHRM Login', () => {
  test('TC_LOGIN_01 - login page renders all required elements', async ({ loginPage }) => {
    await expect.poll(() => loginPage.isLogoLoaded()).toBe(true);
    await expect(loginPage.usernameInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.loginButton).toBeVisible();
    await expect(loginPage.forgotPasswordLink).toBeVisible();
  });

  test('TC_LOGIN_02 - successful login lands on the dashboard', async ({ dashboardPage }) => {
    // The dashboardPage fixture performs the login via its loginPage dependency.
    await expect(dashboardPage.dashboardHeading).toBeVisible();
    await expect(dashboardPage.userDropdown).toBeVisible();
    expect(await dashboardPage.getCurrentUrl()).toContain(routes.dashboard);
  });

  // Data-driven from the LoginNegative sheet of data/testData.xlsx.
  invalidLoginScenarios.forEach((scenario) => {
    test(`${scenario.testCaseId} - login fails: ${scenario.scenario}`, async ({ loginPage }) => {
      await loginPage.login({ username: scenario.username, password: scenario.password });

      await expect(loginPage.errorAlert).toBeVisible();
      expect(await loginPage.getErrorMessage()).toBe(scenario.expectedError);
      expect(await loginPage.getCurrentUrl()).toContain(routes.login);
    });
  });

  test('TC_LOGIN_06 - validation error when username is empty', async ({ loginPage }) => {
    await loginPage.fillPassword('anyPassword123');
    await loginPage.submit();

    await expect(loginPage.requiredFieldMessages).toHaveCount(1);
    await expect(loginPage.requiredFieldMessages.first()).toHaveText(
      expectedMessages.requiredField
    );
  });

  test('TC_LOGIN_07 - validation error when password is empty', async ({ loginPage }) => {
    await loginPage.fillUsername('anyUser');
    await loginPage.submit();

    await expect(loginPage.requiredFieldMessages).toHaveCount(1);
  });

  test('TC_LOGIN_08 - validation error when both fields are empty', async ({ loginPage }) => {
    await loginPage.submit();

    await expect(loginPage.requiredFieldMessages).toHaveCount(2);
  });

  test('TC_LOGIN_09 - password field masks input', async ({ loginPage }) => {
    await loginPage.fillPassword('anyValue123');

    expect(await loginPage.getPasswordInputType()).toBe('password');
  });

  test('TC_LOGIN_10 - forgot password link opens the reset page', async ({ loginPage }) => {
    await loginPage.forgotPasswordLink.click();

    await loginPage.waitForUrlContains(routes.passwordReset);
    expect(await loginPage.getCurrentUrl()).toContain(routes.passwordReset);
  });

  test('TC_LOGIN_11 - logout returns the user to the login page', async ({
    loginPage,
    dashboardPage,
  }) => {
    await dashboardPage.logout();

    await loginPage.waitForUrlContains(routes.login);
    await expect(loginPage.loginButton).toBeVisible();
  });
});

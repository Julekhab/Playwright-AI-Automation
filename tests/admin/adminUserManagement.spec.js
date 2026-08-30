const { test, expect } = require('../../fixtures/testFixtures');
const {
  adminSearchScenarios,
  adminRoleFilterScenarios,
  expectedColumns,
  testInputs,
  expectedMessages,
} = require('../../data/testData');
const { routes } = require('../../config/environment');

test.describe('Admin - User Management', () => {
  test('TC_ADMIN_01 - admin module loads from the dashboard side menu', async ({ adminPage }) => {
    await expect(adminPage.topbarHeading).toHaveText(expectedMessages.adminHeading);
    await expect(adminPage.topbarSubHeading).toHaveText(expectedMessages.adminSubHeading);
    expect(await adminPage.getCurrentUrl()).toContain(routes.admin);
  });

  test('TC_ADMIN_02 - search filters and results table are rendered', async ({ adminPage }) => {
    await expect(adminPage.usernameFilter).toBeVisible();
    await expect(adminPage.searchButton).toBeVisible();
    await expect(adminPage.resetButton).toBeVisible();
    await expect(adminPage.tableRows.first()).toBeVisible();
  });

  test('TC_ADMIN_03 - system users table exposes the expected columns', async ({ adminPage }) => {
    await expect(adminPage.tableRows.first()).toBeVisible();
    const headers = await adminPage.getColumnHeaderTexts();

    expect(headers).toEqual(expect.arrayContaining(expectedColumns.Admin));
  });

  // Data-driven from the AdminUserSearch sheet of data/testData.xlsx.
  adminSearchScenarios.forEach((scenario) => {
    test(`${scenario.testCaseId} - ${scenario.scenario}`, async ({ adminPage }) => {
      await adminPage.searchByUsername(scenario.username);

      if (scenario.expectedOutcome === 'none') {
        await expect(adminPage.noRecordsMessage).toBeVisible();
        await expect(adminPage.tableRows).toHaveCount(0);
        return;
      }

      await expect(adminPage.tableRows.first()).toBeVisible();
      const usernames = await adminPage.getUsernameColumnTexts();
      expect(usernames.some((username) => username.includes(scenario.username))).toBe(true);
    });
  });

  // Data-driven from the AdminRoleFilter sheet of data/testData.xlsx.
  adminRoleFilterScenarios.forEach((scenario) => {
    test(`${scenario.testCaseId} - ${scenario.scenario}`, async ({ adminPage }) => {
      await adminPage.filterByUserRole(scenario.role);
      await adminPage.search();

      await expect(adminPage.tableRows.first()).toBeVisible();

      // Polled so the check retries until the filtered result set has replaced
      // the unfiltered one, rather than reading a half-updated table once.
      await expect
        .poll(async () => {
          const roles = await adminPage.getUserRoleColumnTexts();
          return roles.length > 0 && roles.every((role) => role === scenario.role);
        })
        .toBe(true);
    });
  });

  test('TC_ADMIN_07 - reset clears the username filter', async ({ adminPage }) => {
    await adminPage.filterByUsername(testInputs.adminResetFilterValue);
    await expect(adminPage.usernameFilter).toHaveValue(testInputs.adminResetFilterValue);

    await adminPage.reset();

    await expect(adminPage.usernameFilter).toHaveValue('');
  });

  test('TC_ADMIN_08 - reported record count is consistent with the rendered rows', async ({
    adminPage,
  }) => {
    await expect(adminPage.tableRows.first()).toBeVisible();
    // Polled: the banner renders after the rows, so read it only once it has.
    await expect.poll(() => adminPage.getReportedRecordCount()).toBeGreaterThan(0);

    const reportedCount = await adminPage.getReportedRecordCount();
    const renderedRows = await adminPage.tableRows.count();

    // A single page never shows more rows than the total the banner reports.
    expect(renderedRows).toBeLessThanOrEqual(reportedCount);
  });
});

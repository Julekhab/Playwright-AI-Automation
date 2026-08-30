const { test, expect } = require('../../fixtures/testFixtures');
const {
  pimSearchScenarios,
  expectedColumns,
  testInputs,
  expectedMessages,
} = require('../../data/testData');
const { routes } = require('../../config/environment');

test.describe('PIM - Employee List', () => {
  test('TC_PIM_01 - pim module loads from the dashboard side menu', async ({ pimPage }) => {
    await expect(pimPage.topbarHeading).toHaveText(expectedMessages.pimHeading);
    expect(await pimPage.getCurrentUrl()).toContain(routes.pim);
  });

  test('TC_PIM_02 - search filters and results table are rendered', async ({ pimPage }) => {
    await expect(pimPage.employeeIdFilter).toBeVisible();
    await expect(pimPage.employeeNameFilter).toBeVisible();
    await expect(pimPage.searchButton).toBeVisible();
    await expect(pimPage.resetButton).toBeVisible();
    await expect(pimPage.tableRows.first()).toBeVisible();
  });

  test('TC_PIM_03 - employee list table exposes the expected columns', async ({ pimPage }) => {
    await expect(pimPage.tableRows.first()).toBeVisible();
    const headers = await pimPage.getColumnHeaderTexts();

    expect(headers).toEqual(expect.arrayContaining(expectedColumns.PIM));
  });

  // Data-driven from the PimEmployeeSearch sheet of data/testData.xlsx.
  pimSearchScenarios.forEach((scenario) => {
    test(`${scenario.testCaseId} - ${scenario.scenario}`, async ({ pimPage }) => {
      await pimPage.searchByEmployeeId(scenario.employeeId);

      if (scenario.expectedOutcome === 'none') {
        await expect(pimPage.noRecordsMessage).toBeVisible();
        await expect(pimPage.tableRows).toHaveCount(0);
        return;
      }

      await expect(pimPage.tableRows.first()).toBeVisible();
      await expect.poll(() => pimPage.getReportedRecordCount()).toBeGreaterThan(0);
    });
  });

  test('TC_PIM_06 - reset restores the full employee list after a narrowing search', async ({
    pimPage,
  }) => {
    await expect(pimPage.tableRows.first()).toBeVisible();
    // Polled: the "(N) Records Found" banner renders after the rows do, so a
    // one-shot read here can capture a stale or absent count.
    await expect.poll(() => pimPage.getReportedRecordCount()).toBeGreaterThan(0);
    const initialCount = await pimPage.getReportedRecordCount();

    await pimPage.searchByEmployeeId(testInputs.pimNonExistentEmployeeId);
    await expect(pimPage.noRecordsMessage).toBeVisible();

    await pimPage.reset();

    await expect(pimPage.employeeIdFilter).toHaveValue('');
    await expect(pimPage.tableRows.first()).toBeVisible();
    await expect.poll(() => pimPage.getReportedRecordCount()).toBe(initialCount);
  });
});

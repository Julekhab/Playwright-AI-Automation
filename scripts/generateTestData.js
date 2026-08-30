const path = require('path');
const XLSX = require('xlsx');

/**
 * Regenerates `tests/data/testData.xlsx` from the definitions below.
 *
 * The workbook is the data-driven source of truth for the suite, but a binary
 * .xlsx diffs poorly in git — so the authoring format lives here in plain text
 * and the workbook is a build output. Edit this file (or the workbook directly
 * in Excel) and run `npm run data:generate` to rebuild it.
 */
const sheets = {
  // Negative login scenarios — one test is generated per row.
  LoginNegative: [
    {
      testCaseId: 'TC_LOGIN_03',
      scenario: 'invalid username and invalid password',
      username: 'InvalidUser',
      password: 'WrongPassword123',
      expectedError: 'Invalid credentials',
    },
    {
      testCaseId: 'TC_LOGIN_04',
      scenario: 'valid username and invalid password',
      username: 'Admin',
      password: 'IncorrectPassword1',
      expectedError: 'Invalid credentials',
    },
    {
      testCaseId: 'TC_LOGIN_05',
      scenario: 'injection-style input is rejected',
      username: "' OR '1'='1",
      password: 'anything',
      expectedError: 'Invalid credentials',
    },
  ],

  // Admin > User Management search scenarios.
  AdminUserSearch: [
    {
      testCaseId: 'TC_ADMIN_04',
      scenario: 'existing username returns at least one record',
      username: 'Admin',
      expectedOutcome: 'records',
    },
    {
      testCaseId: 'TC_ADMIN_05',
      scenario: 'unknown username returns no records',
      username: 'NoSuchUser12345',
      expectedOutcome: 'none',
    },
  ],

  // PIM > Employee List search scenarios.
  PimEmployeeSearch: [
    {
      testCaseId: 'TC_PIM_04',
      scenario: 'unknown employee id returns no records',
      employeeId: '999999999',
      expectedOutcome: 'none',
    },
    {
      testCaseId: 'TC_PIM_05',
      scenario: 'blank employee id returns the full employee list',
      employeeId: '',
      expectedOutcome: 'records',
    },
  ],

  // Shared expected UI copy, read as key/value pairs.
  ExpectedMessages: [
    { key: 'invalidCredentials', value: 'Invalid credentials' },
    { key: 'requiredField', value: 'Required' },
    { key: 'noRecordsFound', value: 'No Records Found' },
    { key: 'dashboardHeading', value: 'Dashboard' },
    { key: 'adminHeading', value: 'Admin' },
    { key: 'pimHeading', value: 'PIM' },
  ],
};

const buildWorkbook = () => {
  const workbook = XLSX.utils.book_new();

  Object.entries(sheets).forEach(([sheetName, rows]) => {
    const worksheet = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  });

  return workbook;
};

const outputPath = path.join(__dirname, '..', 'tests', 'data', 'testData.xlsx');
XLSX.writeFile(buildWorkbook(), outputPath);
console.log(`Wrote ${outputPath}`);
console.log(`Sheets: ${Object.keys(sheets).join(', ')}`);

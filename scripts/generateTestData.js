const path = require('path');
const XLSX = require('xlsx');

/**
 * Regenerates `data/testData.xlsx` from the definitions below.
 *
 * The workbook is the data-driven source of truth for the suite, but a binary
 * .xlsx diffs poorly in git — so the authoring format lives here in plain text
 * and the workbook is a build output. Edit this file (or the workbook directly
 * in Excel) and run `npm run data:generate` to rebuild it.
 *
 * Rule of thumb: if a value describes *what* is being tested rather than *how*,
 * it belongs in a sheet here, not in a spec.
 */
const sheets = {
  // Negative login scenarios — one test generated per row.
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

  // Required-field validation. Same flow, different field combinations, so the
  // expected message count is the data rather than three near-identical tests.
  LoginValidation: [
    {
      testCaseId: 'TC_LOGIN_06',
      scenario: 'username is empty',
      username: '',
      password: 'anyPassword123',
      expectedMessageCount: 1,
    },
    {
      testCaseId: 'TC_LOGIN_07',
      scenario: 'password is empty',
      username: 'anyUser',
      password: '',
      expectedMessageCount: 1,
    },
    {
      testCaseId: 'TC_LOGIN_08',
      scenario: 'both fields are empty',
      username: '',
      password: '',
      expectedMessageCount: 2,
    },
  ],

  // Admin > User Management username search scenarios.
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

  // Admin > User Management role filtering. Add a row to cover another role.
  AdminRoleFilter: [
    {
      testCaseId: 'TC_ADMIN_06',
      scenario: 'filtering by the Admin role returns only Admin users',
      role: 'Admin',
    },
    {
      testCaseId: 'TC_ADMIN_09',
      scenario: 'filtering by the ESS role returns only ESS users',
      role: 'ESS',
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

  // Expected table column contracts, comma-separated per module.
  ExpectedColumns: [
    { module: 'Admin', columns: 'Username, User Role, Employee Name, Status' },
    { module: 'PIM', columns: 'Id, Last Name, Job Title, Employment Status, Sub Unit' },
  ],

  // Throwaway input values that exist only to drive a UI interaction.
  TestInputs: [
    { key: 'genericPassword', value: 'anyValue123' },
    { key: 'adminResetFilterValue', value: 'SomeUserToClear' },
    { key: 'pimNonExistentEmployeeId', value: '999999999' },
  ],

  // Shared expected UI copy, read as key/value pairs.
  ExpectedMessages: [
    { key: 'invalidCredentials', value: 'Invalid credentials' },
    { key: 'requiredField', value: 'Required' },
    { key: 'noRecordsFound', value: 'No Records Found' },
    { key: 'dashboardHeading', value: 'Dashboard' },
    { key: 'adminHeading', value: 'Admin' },
    { key: 'adminSubHeading', value: 'User Management' },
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

const outputPath = path.join(__dirname, '..', 'data', 'testData.xlsx');
XLSX.writeFile(buildWorkbook(), outputPath);
console.log(`Wrote ${outputPath}`);
console.log(`Sheets: ${Object.keys(sheets).join(', ')}`);

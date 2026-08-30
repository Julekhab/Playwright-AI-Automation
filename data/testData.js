const { readSheet, readKeyValueSheet } = require('./excelReader');
const { environment } = require('../config/environment');

/**
 * Test data accessors.
 *
 * Everything fixed lives in `testData.xlsx` (data-driven, editable in Excel).
 * The single value that legitimately varies per environment — the valid login
 * credential pair — comes from `.env` via `environment`, so real credentials
 * are never committed to the workbook.
 */
const validCredentials = {
  username: environment.validUsername,
  password: environment.validPassword,
};

/**
 * ExpectedColumns stores each module's column contract as one comma-separated
 * cell (easy to edit in Excel); split it back into an array per module.
 */
const expectedColumns = readSheet('ExpectedColumns').reduce(
  (lookup, row) => ({
    ...lookup,
    [row.module]: row.columns
      .split(',')
      .map((column) => column.trim())
      .filter(Boolean),
  }),
  {}
);

module.exports = {
  validCredentials,
  invalidLoginScenarios: readSheet('LoginNegative'),
  loginValidationScenarios: readSheet('LoginValidation'),
  adminSearchScenarios: readSheet('AdminUserSearch'),
  adminRoleFilterScenarios: readSheet('AdminRoleFilter'),
  pimSearchScenarios: readSheet('PimEmployeeSearch'),
  expectedColumns,
  testInputs: readKeyValueSheet('TestInputs'),
  expectedMessages: readKeyValueSheet('ExpectedMessages'),
};

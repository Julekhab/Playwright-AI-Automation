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

module.exports = {
  validCredentials,
  invalidLoginScenarios: readSheet('LoginNegative'),
  adminSearchScenarios: readSheet('AdminUserSearch'),
  pimSearchScenarios: readSheet('PimEmployeeSearch'),
  expectedMessages: readKeyValueSheet('ExpectedMessages'),
};

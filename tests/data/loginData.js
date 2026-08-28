const loginData = require('./loginData.json');
const { environment } = require('../config/environment');

/**
 * Data-driven login test data. Fixed/negative data lives in loginData.json
 * (data-driven, easy to extend without touching code); the one credential
 * pair that legitimately varies per environment (valid login) is sourced
 * from `.env` via `environment`, never hard-coded in JSON or specs.
 */
const validCredentials = {
  username: environment.validUsername,
  password: environment.validPassword,
};

module.exports = {
  validCredentials,
  invalidCredentials: loginData.invalidCredentials,
  lockedOrUnknownCredentials: loginData.lockedOrUnknownCredentials,
  injectionCredentials: loginData.injectionCredentials,
  expectedMessages: loginData.expectedMessages,
};

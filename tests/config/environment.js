const dotenv = require('dotenv');

dotenv.config();

/**
 * Centralized environment configuration.
 * Every environment-dependent value (URLs, credentials) is read here once,
 * so no other file talks to `process.env` directly.
 */
const environment = {
  baseUrl: process.env.BASE_URL || 'https://opensource-demo.orangehrmlive.com',
  loginPath: '/web/index.php/auth/login',
  dashboardPath: '/web/index.php/dashboard/index',
  validUsername: process.env.VALID_USERNAME || 'Admin',
  validPassword: process.env.VALID_PASSWORD || 'admin123',
};

const getLoginUrl = () => `${environment.baseUrl}${environment.loginPath}`;
const getDashboardUrl = () => `${environment.baseUrl}${environment.dashboardPath}`;

module.exports = { environment, getLoginUrl, getDashboardUrl };

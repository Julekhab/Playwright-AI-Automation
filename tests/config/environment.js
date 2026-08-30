const dotenv = require('dotenv');

dotenv.config();

/**
 * Single source of truth for environment configuration.
 *
 * `playwright.config.js` imports `environment.baseUrl` from here rather than
 * reading `process.env.BASE_URL` itself, so the URL and its default are
 * defined in exactly one place.
 */
const environment = {
  baseUrl: process.env.BASE_URL || 'https://opensource-demo.orangehrmlive.com',
  validUsername: process.env.VALID_USERNAME || 'Admin',
  validPassword: process.env.VALID_PASSWORD || 'admin123',
};

/** Route paths for every module the suite covers. */
const routes = {
  login: '/web/index.php/auth/login',
  dashboard: '/web/index.php/dashboard/index',
  admin: '/web/index.php/admin/viewSystemUsers',
  pim: '/web/index.php/pim/viewEmployeeList',
  passwordReset: '/web/index.php/auth/requestPasswordResetCode',
};

const urlFor = (route) => `${environment.baseUrl}${routes[route]}`;

module.exports = { environment, routes, urlFor };

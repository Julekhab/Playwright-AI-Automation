const { spawnSync } = require('child_process');
const { routes, urlFor } = require('../config/environment');

/**
 * Launches `playwright codegen` against a route from config/environment.js.
 *
 * Exists so the codegen target is derived from the same BASE_URL as the tests
 * instead of being hard-coded in package.json — pointing BASE_URL at another
 * environment must repoint codegen with it.
 *
 * Usage:
 *   npm run codegen              # login page (default)
 *   npm run codegen -- admin     # any route name from `routes`
 *   npm run codegen -- --dry-run # print the target URL without launching
 */
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const routeName = args.find((arg) => !arg.startsWith('--')) || 'login';

if (!routes[routeName]) {
  console.error(
    `Unknown route "${routeName}". Available routes: ${Object.keys(routes).join(', ')}`
  );
  process.exit(1);
}

const targetUrl = urlFor(routeName);
console.log(`codegen target: ${targetUrl}`);

if (dryRun) {
  process.exit(0);
}

const result = spawnSync(`npx playwright codegen "${targetUrl}"`, {
  stdio: 'inherit',
  shell: true,
});

process.exit(result.status === null ? 1 : result.status);

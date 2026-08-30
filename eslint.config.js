const prettierConfig = require('eslint-config-prettier');

module.exports = [
  {
    ignores: ['node_modules', 'playwright-report', 'test-results', '**/*.json', '**/*.xlsx'],
  },
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'commonjs',
      globals: {
        process: 'readonly',
        console: 'readonly',
        module: 'readonly',
        require: 'readonly',
        __dirname: 'readonly',
      },
    },
    rules: {
      camelcase: ['error', { properties: 'never' }],
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'prefer-const': 'error',
      'no-var': 'error',
      eqeqeq: ['error', 'always'],
    },
  },
  prettierConfig,
  {
    // Must come last so it overrides the general block: the data generator is a
    // CLI script, so its progress output is intentional.
    files: ['scripts/**/*.js'],
    rules: { 'no-console': 'off' },
  },
  {
    // A Playwright fixture's parameter list is declarative: naming a dependency
    // is how a fixture states a prerequisite and orders setup, even when it
    // never reads that fixture's value. Unused *locals* are still reported.
    files: ['tests/fixtures/**/*.js'],
    rules: { 'no-unused-vars': ['warn', { args: 'none' }] },
  },
];

const path = require('path');
const XLSX = require('xlsx');

const workbookPath = path.join(__dirname, 'testData.xlsx');

let cachedWorkbook;

/**
 * Reads the workbook once and caches it. The read is deliberately synchronous:
 * Playwright collects tests synchronously, so data-driven `test()` generation
 * cannot await an async read.
 */
const loadWorkbook = () => {
  if (!cachedWorkbook) {
    cachedWorkbook = XLSX.readFile(workbookPath);
  }
  return cachedWorkbook;
};

/**
 * Returns a sheet as an array of row objects keyed by column header.
 * @param {string} sheetName
 * @returns {Array<Record<string, string>>}
 */
const readSheet = (sheetName) => {
  const workbook = loadWorkbook();
  const sheet = workbook.Sheets[sheetName];

  if (!sheet) {
    throw new Error(
      `Sheet "${sheetName}" not found in ${workbookPath}. ` +
        `Available sheets: ${workbook.SheetNames.join(', ')}. ` +
        'Run `npm run data:generate` if the workbook is missing or stale.'
    );
  }

  return XLSX.utils.sheet_to_json(sheet, { defval: '' });
};

/**
 * Returns a two-column (key/value) sheet as a plain lookup object.
 * @param {string} sheetName
 * @returns {Record<string, string>}
 */
const readKeyValueSheet = (sheetName) =>
  readSheet(sheetName).reduce((lookup, row) => ({ ...lookup, [row.key]: row.value }), {});

module.exports = { readSheet, readKeyValueSheet, workbookPath };

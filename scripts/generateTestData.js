const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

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
 *
 * Writing uses ExcelJS because it can style cells (frozen headers, widths,
 * filters) — SheetJS's community build cannot. Reading still uses SheetJS,
 * which is synchronous; see data/excelReader.js for why that matters.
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

/** What each sheet is for — shown on the README sheet. */
const sheetPurpose = {
  LoginNegative: 'Negative login scenarios (one test per row)',
  LoginValidation: 'Required-field cases and their expected message count',
  AdminUserSearch: 'Admin > User Management username searches',
  AdminRoleFilter: 'Admin > User Management role filtering (one row per role)',
  PimEmployeeSearch: 'PIM > Employee List employee-id searches',
  ExpectedColumns: 'Expected table columns per module (comma-separated)',
  TestInputs: 'Throwaway input values, as key/value',
  ExpectedMessages: 'Expected UI copy, as key/value',
};

const palette = {
  headerFill: 'FF2F5597',
  headerText: 'FFFFFFFF',
  stripeFill: 'FFF2F5FA',
  border: 'FFD9D9D9',
  titleText: 'FF2F5597',
};

const thinBorder = {
  top: { style: 'thin', color: { argb: palette.border } },
  left: { style: 'thin', color: { argb: palette.border } },
  bottom: { style: 'thin', color: { argb: palette.border } },
  right: { style: 'thin', color: { argb: palette.border } },
};

/** Width that fits the header and the widest value, within sane bounds. */
const widthFor = (key, rows) => {
  const valueLengths = rows.map((row) => String(row[key] ?? '').length);
  return Math.min(Math.max(key.length, ...valueLengths) + 4, 55);
};

/** Frozen bold header, filter, zebra striping and borders. */
const formatDataSheet = (sheet, keys) => {
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
  sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: keys.length } };

  const headerRow = sheet.getRow(1);
  headerRow.height = 22;
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: palette.headerText } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: palette.headerFill } };
    cell.alignment = { vertical: 'middle', horizontal: 'left' };
    cell.border = thinBorder;
  });

  sheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
    if (rowNumber === 1) {
      return;
    }
    row.eachCell({ includeEmpty: true }, (cell) => {
      cell.alignment = { vertical: 'top', wrapText: true };
      cell.border = thinBorder;
      if (rowNumber % 2 === 0) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: palette.stripeFill } };
      }
    });
  });
};

/** Leading sheet explaining that the workbook is generated. */
const addReadmeSheet = (workbook) => {
  const sheet = workbook.addWorksheet('README');
  sheet.columns = [
    { key: 'a', width: 26 },
    { key: 'b', width: 62 },
  ];

  const title = sheet.addRow(['OrangeHRM Playwright — test data']);
  title.font = { bold: true, size: 14, color: { argb: palette.titleText } };
  sheet.addRow([]);

  [
    ['Generated by', 'scripts/generateTestData.js'],
    ['Rebuild with', 'npm run data:generate'],
    ['Read by', 'data/excelReader.js -> data/testData.js'],
    ['Note', 'Edits made here are overwritten on the next rebuild — mirror them into the script.'],
    ['Traceability', 'Each row’s testCaseId becomes the prefix of the generated test title.'],
  ].forEach(([label, value]) => {
    const row = sheet.addRow([label, value]);
    row.getCell(1).font = { bold: true };
    row.getCell(2).alignment = { wrapText: true, vertical: 'top' };
  });

  sheet.addRow([]);
  const sheetsHeader = sheet.addRow(['Sheet', 'Purpose']);
  sheetsHeader.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: palette.headerText } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: palette.headerFill } };
    cell.border = thinBorder;
  });

  Object.entries(sheetPurpose).forEach(([name, purpose]) => {
    const row = sheet.addRow([name, purpose]);
    row.eachCell((cell) => {
      cell.border = thinBorder;
      cell.alignment = { wrapText: true, vertical: 'top' };
    });
  });
};

const buildWorkbook = () => {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'scripts/generateTestData.js';
  workbook.created = new Date();

  addReadmeSheet(workbook);

  Object.entries(sheets).forEach(([sheetName, rows]) => {
    const keys = Object.keys(rows[0] || {});
    const sheet = workbook.addWorksheet(sheetName);

    sheet.columns = keys.map((key) => ({ header: key, key, width: widthFor(key, rows) }));
    rows.forEach((row) => sheet.addRow(row));

    formatDataSheet(sheet, keys);
  });

  return workbook;
};

/** Blank cells are easy to miss in a table, so label them. */
const formatCell = (value) =>
  value === '' || value === undefined || value === null
    ? '_(blank)_'
    : String(value).replace(/\|/g, '\\|');

/**
 * Renders the same data as Markdown tables.
 *
 * A .xlsx is a binary zip: it cannot be read in an editor and produces no
 * useful git diff. This mirror exists so the data is reviewable in a pull
 * request and in the IDE. The workbook remains the file the tests read.
 */
const buildMarkdown = () => {
  const lines = [
    '# Test data',
    '',
    '> **Generated file — do not edit.** Rebuild with `npm run data:generate`',
    '> after changing `scripts/generateTestData.js`.',
    '',
    'A readable mirror of [`testData.xlsx`](./testData.xlsx), which is the file the',
    'tests actually read. The workbook is binary, so this Markdown exists to make',
    'the data reviewable in an editor and diffable in git.',
    '',
    'One test is generated per row; each row’s `testCaseId` becomes the prefix of',
    'the generated test title.',
    '',
  ];

  Object.entries(sheets).forEach(([sheetName, rows]) => {
    const keys = Object.keys(rows[0] || {});
    lines.push(`## ${sheetName}`, '', `${sheetPurpose[sheetName]}.`, '');
    lines.push(`| ${keys.join(' | ')} |`);
    lines.push(`| ${keys.map(() => '---').join(' | ')} |`);
    rows.forEach((row) => {
      lines.push(`| ${keys.map((key) => formatCell(row[key])).join(' | ')} |`);
    });
    lines.push('');
  });

  return lines.join('\n');
};

const dataDir = path.join(__dirname, '..', 'data');
const workbookPath = path.join(dataDir, 'testData.xlsx');
const markdownPath = path.join(dataDir, 'testData.md');

buildWorkbook()
  .xlsx.writeFile(workbookPath)
  .then(() => {
    fs.writeFileSync(markdownPath, buildMarkdown(), 'utf8');
    console.log(`Wrote ${workbookPath}`);
    console.log(`Wrote ${markdownPath} (readable mirror)`);
    console.log(`Sheets: README, ${Object.keys(sheets).join(', ')}`);
  })
  .catch((error) => {
    console.error(`Failed to write ${workbookPath}:`, error.message);
    process.exit(1);
  });

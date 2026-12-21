// Functional compatibility check for banking spreadsheet exports; synthetic data only.
const assert = require('node:assert/strict');
const XLSX = require('xlsx');
const rows = [['Account', 'Customer', 'Amount', 'Currency'],
  ['0000000063', 'Synthetic customer', 99000.60, 'NGN'],
  ['0000000078', 'Synthetic company', -995.80, 'NGN']];
const workbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(rows), 'Transactions');
for (const bookType of ['xlsx', 'xls']) {
  const bytes = XLSX.write(workbook, { type: 'buffer', bookType });
  const reopened = XLSX.read(bytes, { type: 'buffer' });
  assert.deepEqual(XLSX.utils.sheet_to_json(reopened.Sheets.Transactions, { header: 1 }), rows);
}
const csv = XLSX.utils.sheet_to_csv(workbook.Sheets.Transactions);
assert.ok(csv.includes('0000000063'));
assert.ok(csv.includes('99000.6'));
assert.equal(XLSX.version, '0.20.3');
console.log('PASS: XLSX/XLS round trips and CSV export retain account IDs, amounts and rows');

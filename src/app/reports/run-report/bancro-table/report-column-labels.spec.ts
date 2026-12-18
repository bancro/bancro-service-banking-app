import { displayReportColumn } from './report-column-labels';
describe('Report presentation labels', () => {
  it('describes ledger IDs and running balances without relabelling unrelated report fields', () => {
    expect(displayReportColumn('transtype', 'GeneralLedgerReport')).toBe('Journal entry ID');
    expect(displayReportColumn('reportid', 'GeneralLedgerReport')).toBe('GL code');
    expect(displayReportColumn('dayclosingbalance', 'GeneralLedgerReport')).toBe('Running balance');
    expect(displayReportColumn('transtype', 'Another report')).toBe('Transaction type');
    expect(displayReportColumn('clients', 'Active Loan Summary per Branch')).toBe('Active borrowers');
    expect(displayReportColumn('clients', 'Another report')).toBe('Customers');
    expect(displayReportColumn('Outstanding', 'Client Loan Account Schedule')).toBe('Principal outstanding');
    expect(displayReportColumn('Outstanding', 'Another report')).toBe('Outstanding');
  });
  it('expands legacy finance aliases and spelling mistakes', () => {
    expect(displayReportColumn('principalout')).toBe('Principal outstanding');
    expect(displayReportColumn('intrestpaid')).toBe('Interest paid');
    expect(displayReportColumn('Recept_no')).toBe('Receipt number');
    expect(displayReportColumn('Amountarres')).toBe('Amount in arrears');
  });
  it('separates snake and camel case without dropping acronyms', () => {
    expect(displayReportColumn('client_id')).toBe('Client ID');
    expect(displayReportColumn('branchName')).toBe('Branch Name');
  });
  it('preserves meaningful unknown titles and punctuation', () => {
    expect(displayReportColumn('Portfolio at Risk %')).toBe('Portfolio at Risk %');
    expect(displayReportColumn('Balance B/F')).toBe('Balance B/F');
  });
  it('handles missing labels without changing the report rows', () => {
    expect(displayReportColumn(null)).toBe('Column');
    expect(displayReportColumn('')).toBe('Column');
    const row = ['000019', '0.0000123'];
    const copy = [...row];
    displayReportColumn('account_no');
    expect(row).toEqual(copy);
  });
});

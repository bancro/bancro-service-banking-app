import { repaymentScheduleCsv } from './repayment-schedule-csv';

describe('Complete repayment schedule CSV', () => {
  it('exports every period, disbursement and server totals independently of table paging', () => {
    const periods = Array.from({ length: 151 }, (_, index) => ({
      period: index,
      disbursementOnly: index === 0,
      dueDate: [2027, 1, 3],
      principalDue: index ? 250 : undefined,
      totalPaidForPeriod: 0,
      totalOutstandingForPeriod: 250,
    }));
    const csv = repaymentScheduleCsv(
      { periods, totalRepaymentExpected: 37500, totalRepayment: 0, totalOutstanding: 37500 },
      'NGN',
    );
    const rows = csv.trim().split('\r\n');
    expect(rows.length).toBe(153);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(rows[1]).toContain('"Disbursement"');
    expect(rows[151]).toContain('"150","Installment"');
    expect(rows[2]).toContain('"2027-01-03"');
    expect(rows[152]).toContain('"Total"');
    expect(rows[152]).toContain('"37500"');
  });
  it('keeps zero, missing and negative numeric values distinct and escapes spreadsheet text', () => {
    const csv = repaymentScheduleCsv({ periods: [{ period: 1, principalDue: -5, totalPaidForPeriod: 0 }] }, '=X,"Y"');
    expect(csv).toContain('"-5"');
    expect(csv).toContain('"0"');
    expect(csv).toContain('"\'=X,""Y"""');
    expect(csv).not.toContain('undefined');
  });
  it('rejects an absent or empty schedule instead of downloading an empty file', () => {
    expect(() => repaymentScheduleCsv(null, 'NGN')).toThrow();
    expect(() => repaymentScheduleCsv({ periods: [] }, 'NGN')).toThrow();
  });
});

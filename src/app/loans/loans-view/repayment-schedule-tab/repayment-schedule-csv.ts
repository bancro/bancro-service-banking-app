/** Export the complete authorized schedule, including disbursement rows and server totals. */
export function repaymentScheduleCsv(schedule: any, currency: string): string {
  if (!Array.isArray(schedule?.periods) || !schedule.periods.length) {
    throw new Error('No repayment schedule is available to download.');
  }
  const date = (value: number[]) =>
    Array.isArray(value) && value.length === 3
      ? value.map((part, index) => String(part).padStart(index === 0 ? 4 : 2, '0')).join('-')
      : '';
  const headings = [
    'Period',
    'Row type',
    'Days',
    'Due date',
    'Paid date',
    'Currency',
    'Loan balance',
    'Principal due',
    'Interest',
    'Fees',
    'Penalties',
    'Due',
    'Paid',
    'In advance',
    'Late',
    'Waived',
    'Outstanding',
  ];
  const rows = schedule.periods.map((period: any) => [
    period.period,
    period.period == null || period.disbursementOnly
      ? 'Disbursement'
      : period.downPaymentPeriod
      ? 'Down payment'
      : period.isAdditional
      ? 'Additional installment'
      : 'Installment',
    period.daysInPeriod,
    date(period.dueDate),
    date(period.obligationsMetOnDate),
    currency,
    period.principalLoanBalanceOutstanding,
    period.principalDue,
    period.interestOriginalDue,
    period.feeChargesDue,
    period.penaltyChargesDue,
    period.totalDueForPeriod,
    period.totalPaidForPeriod,
    period.totalPaidInAdvanceForPeriod,
    period.totalPaidLateForPeriod,
    period.totalWaivedForPeriod,
    period.totalOutstandingForPeriod,
  ]);
  rows.push([
    'Total',
    '',
    '',
    '',
    '',
    currency,
    '',
    schedule.totalPrincipalExpected,
    schedule.totalInterestCharged,
    schedule.totalFeeChargesCharged,
    schedule.totalPenaltyChargesCharged,
    schedule.totalRepaymentExpected,
    schedule.totalRepayment,
    schedule.totalPaidInAdvance,
    schedule.totalPaidLate,
    schedule.totalWaived,
    schedule.totalOutstanding,
  ]);
  const cell = (value: any) => {
    let text = value == null ? '' : String(value);
    if (typeof value === 'string' && /^[\s]*[=+\-@]/.test(text)) {
      text = '\'' + text;
    }
    return '"' + text.replace(/"/g, '""') + '"';
  };
  return '\uFEFF' + [headings, ...rows].map((row) => row.map(cell).join(',')).join('\r\n') + '\r\n';
}

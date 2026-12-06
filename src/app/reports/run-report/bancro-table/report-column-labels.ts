/** Presentation labels only; API aliases and CSV headers stay unchanged. */
const labels: { [key: string]: string } = {
  principalout: 'Principal outstanding',
  principalpaid: 'Principal paid',
  intrestout: 'Interest outstanding',
  intrestpaid: 'Interest paid',
  amountarres: 'Amount in arrears',
  activeloan: 'Active loans',
  groupcount: 'Groups',
  centercount: 'Centres',
  clients: 'Customers',
  blance: 'Balance',
  intrest: 'Interest',
  intrestamount: 'Interest amount',
  recepitno: 'Receipt number',
  receptno: 'Receipt number',
  receiptno: 'Receipt number',
  svgsact: 'Savings account',
  accno: 'Account number',
  accountno: 'Account number',
  actype: 'Account type',
  acctxntype: 'Transaction type',
  aftertxn: 'Balance after transaction',
  curr: 'Currency',
  dis: 'Disbursements',
  disbamount: 'Disbursed amount',
  disbdate: 'Disbursed date',
  dayclosingbalance: 'Closing balance',
  openingbalance: 'Opening balance',
  glcode: 'GL code',
  intr: 'Interest',
  netexpcash: 'Expected net cash flow',
  prin: 'Principal',
  pen: 'Penalties',
  noofloanarres: 'Loans in arrears',
  outstandingloanbalancederived: 'Outstanding loan balance',
  principaldisbursedderived: 'Principal disbursed',
  transtype: 'Transaction type',
  transactionid: 'Transaction ID',
  txnid: 'Transaction ID',
  txntype: 'Transaction type',
  txnamount: 'Transaction amount',
  txndate: 'Transaction date',
  txndatetime: 'Transaction date and time',
  txneffdate: 'Effective date',
  mobileno: 'Mobile number',
  nameno: 'Account name and number',
  reportid: 'Report ID',
  createdbyid: 'Created by ID',
  acid1: 'Account ID',
  cid: 'Customer ID',
  gid: 'Group ID',
  savaccountname: 'Savings account name',
  savaccountnumber: 'Savings account number',
  dadate: 'Disbursement date',
  loanpurpose: 'Loan purpose',
  loantypeenum: 'Loan type',
  enumvalue: 'Type',
  concatmcdisplaynameidmcid: 'Customer',
};
export function displayReportColumn(source: string): string {
  if (!source || !source.trim()) {
    return 'Column';
  }
  const key = source.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (labels[key]) {
    return labels[key];
  }
  const label = source
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\bid\b/gi, 'ID')
    .replace(/\bgl\b/gi, 'GL');
  return label.charAt(0).toUpperCase() + label.slice(1);
}

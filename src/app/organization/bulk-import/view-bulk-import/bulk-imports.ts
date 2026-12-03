/** TODO: Refactor Permissions */
export const BulkImports = [
  {
    name: 'Offices',
    entityType: 'offices',
    urlSuffix: '/offices',
    permission: 'READ_OFFICE',
    formFields: 0
  },
  {
    name: 'Users',
    entityType: 'users',
    urlSuffix: '/users',
    permission: 'READ_USER',
    formFields: 2
  },
  {
    name: 'Groups',
    entityType: 'groups',
    urlSuffix: '/groups',
    permission: 'READ_GROUP',
    formFields: 2
  },
  {
    name: 'Centers',
    entityType: 'centers',
    urlSuffix: '/centers',
    permission: 'READ_CENTER',
    formFields: 2
  },
  {
    name: 'Clients',
    entityType: 'client',
    urlSuffix: '/clients',
    permission: 'READ_CLIENT',
    formFields: 3
  },
  {
    name: 'Employees',
    entityType: 'staff',
    urlSuffix: '/staff',
    permission: 'READ_STAFF',
    formFields: 1
  },
  {
    name: 'Guarantors',
    entityType: 'guarantors',
    urlSuffix: '/loans/1/guarantors',
    permission: 'READ_GUARANTOR',
    formFields: 1
  },
  {
    name: 'Journal Entries',
    entityType: 'gljournalentries',
    urlSuffix: '/journalentries',
    permission: 'READ_JOURNALENTRY',
    formFields: 1
  },
  {
    name: 'Loan Accounts',
    entityType: 'loans',
    urlSuffix: '/loans',
    permission: 'READ_LOAN',
    formFields: 2
  },
  {
    name: 'Savings Accounts',
    entityType: 'savingsaccount',
    urlSuffix: '/savingsaccounts',
    permission: 'READ_SAVINGSACCOUNT',
    formFields: 2
  },
  {
    name: 'Fixed Deposit Accounts',
    entityType: 'fixeddepositaccounts',
    urlSuffix: '/fixeddepositaccounts',
    permission: 'READ_FIXEDDEPOSITACCOUNT',
    formFields: 2
  },
  {
    name: 'Recurring Deposit Accounts',
    entityType: 'recurringdeposits',
    urlSuffix: '/recurringdepositaccounts',
    permission: 'READ_RECURRINGDEPOSITACCOUNT',
    formFields: 2
  },
  {
    name: 'Chart of Accounts',
    entityType: 'chartofaccounts',
    urlSuffix: '/glaccounts',
    permission: 'READ_GLACCOUNT',
    formFields: 2
  },
  {
    name: 'Share Accounts',
    entityType: 'shareaccounts',
    urlSuffix: '/accounts/share',
    permission: 'READ_SHAREACCOUNT',
    formFields: 1
  },
  {
    name: 'Loan Repayments',
    entityType: 'loantransactions',
    urlSuffix: '/loans/repayments',
    permission: 'READ_LOAN',
    formFields: 1
  },
  {
    name: 'Savings Transactions',
    entityType: 'savingstransactions',
    urlSuffix: '/savingsaccounts/transactions',
    permission: 'READ_SAVINGSACCOUNT',
    formFields: 1
  },
  {
    name: 'Fixed Deposit Transactions',
    entityType: 'fixeddeposittransactions',
    urlSuffix: '/fixeddepositaccounts/transaction',
    permission: 'READ_FIXEDDEPOSITACCOUNT',
    formFields: 1
  },
  {
    name: 'Recurring Deposit Transactions',
    entityType: 'recurringdepositstransactions',
    urlSuffix: '/recurringdepositaccounts/transactions',
    permission: 'READ_RECURRINGDEPOSITACCOUNT',
    formFields: 1
  }
];

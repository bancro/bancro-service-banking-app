import { LoanCreditBalanceRefundComponent } from './loan-credit-balance-refund.component';
import { loanActionFormTests } from 'app/shared/testing/loan-action-form.testing';

describe('LoanCreditBalanceRefundComponent', () =>
  loanActionFormTests(
    LoanCreditBalanceRefundComponent,
    'creditBalanceLoanForm',
    'transactionDate',
    'submitLoanActionButton',
    'creditBalanceRefund',
  ));

import { LoansAccountCloseComponent } from './loans-account-close.component';
import { loanActionFormTests } from 'app/shared/testing/loan-action-form.testing';

describe('LoansAccountCloseComponent', () =>
  loanActionFormTests(
    LoansAccountCloseComponent,
    'closeLoanForm',
    'transactionDate',
    'submitLoanActionButton',
    'close',
  ));

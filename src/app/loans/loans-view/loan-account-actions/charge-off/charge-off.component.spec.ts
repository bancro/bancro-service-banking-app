import { ChargeOffComponent } from './charge-off.component';
import { loanActionFormTests } from 'app/shared/testing/loan-action-form.testing';

describe('ChargeOffComponent', () =>
  loanActionFormTests(
    ChargeOffComponent,
    'chargeoffLoanForm',
    'transactionDate',
    'submitLoanActionButton',
    'charge-off',
  ));

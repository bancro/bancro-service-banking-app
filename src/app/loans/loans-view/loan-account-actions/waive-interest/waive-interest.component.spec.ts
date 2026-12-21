import { WaiveInterestComponent } from './waive-interest.component';
import { loanActionFormTests } from 'app/shared/testing/loan-action-form.testing';

describe('WaiveInterestComponent', () =>
  loanActionFormTests(
    WaiveInterestComponent,
    'loanInterestForm',
    'transactionDate',
    'submitLoanActionButton',
    'waiveinterest',
  ));

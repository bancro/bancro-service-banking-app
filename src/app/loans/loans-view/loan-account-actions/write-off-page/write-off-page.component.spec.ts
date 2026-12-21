import { WriteOffPageComponent } from './write-off-page.component';
import { loanActionFormTests } from 'app/shared/testing/loan-action-form.testing';

describe('WriteOffPageComponent', () =>
  loanActionFormTests(WriteOffPageComponent, 'writeOffForm', 'transactionDate', 'submitLoanActionButton', 'writeoff'));

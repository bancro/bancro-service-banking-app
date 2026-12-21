import { CloseAsRescheduledComponent } from './close-as-rescheduled.component';
import { loanActionFormTests } from 'app/shared/testing/loan-action-form.testing';

describe('CloseAsRescheduledComponent', () =>
  loanActionFormTests(
    CloseAsRescheduledComponent,
    'closeLoanForm',
    'transactionDate',
    'submitLoanActionButton',
    'close-rescheduled',
  ));

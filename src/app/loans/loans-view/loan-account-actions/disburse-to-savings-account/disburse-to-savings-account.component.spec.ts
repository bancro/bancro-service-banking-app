import { DisburseToSavingsAccountComponent } from './disburse-to-savings-account.component';
import { loanActionFormTests } from 'app/shared/testing/loan-action-form.testing';

describe('DisburseToSavingsAccountComponent', () =>
  loanActionFormTests(
    DisburseToSavingsAccountComponent,
    'disbursementForm',
    'actualDisbursementDate',
    'loanActionButtons',
    'disbursetosavings',
  ));

import { AssignLoanOfficerComponent } from './assign-loan-officer.component';
import { loanActionFormTests } from 'app/shared/testing/loan-action-form.testing';

describe('AssignLoanOfficerComponent', () =>
  loanActionFormTests(
    AssignLoanOfficerComponent,
    'assignOfficerForm',
    'assignmentDate',
    'loanActionButtons',
    'assignLoanOfficer',
  ));

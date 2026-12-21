import { StandingInstructionsTabComponent } from './standing-instructions-tab.component';
import { LoansService } from 'app/loans/loans.service';
import { standingInstructionTests } from 'app/shared/testing/standing-instruction.testing';

describe('loans/loans-view standing instructions', () =>
  standingInstructionTests(StandingInstructionsTabComponent, LoansService, 'loanDetailsData', ['transfer-funds']));

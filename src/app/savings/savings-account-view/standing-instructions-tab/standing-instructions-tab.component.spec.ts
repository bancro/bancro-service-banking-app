import { StandingInstructionsTabComponent } from './standing-instructions-tab.component';
import { SavingsService } from 'app/savings/savings.service';
import { standingInstructionTests } from 'app/shared/testing/standing-instruction.testing';

describe('savings/savings-account-view standing instructions', () =>
  standingInstructionTests(StandingInstructionsTabComponent, SavingsService, 'savingsAccountData', ['transfer-funds']));

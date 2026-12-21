import { StandingInstructionsTabComponent } from './standing-instructions-tab.component';
import { FixedDepositsService } from 'app/deposits/fixed-deposits/fixed-deposits.service';
import { standingInstructionTests } from 'app/shared/testing/standing-instruction.testing';

describe('deposits/fixed-deposits/fixed-deposit-account-view standing instructions', () =>
  standingInstructionTests(StandingInstructionsTabComponent, FixedDepositsService, 'fixedDepositsAccountData', [
    'transactions',
    'account-transfers',
  ]));

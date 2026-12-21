import { StandingInstructionsTabComponent } from './standing-instructions-tab.component';
import { RecurringDepositsService } from 'app/deposits/recurring-deposits/recurring-deposits.service';
import { standingInstructionTests } from 'app/shared/testing/standing-instruction.testing';

describe('deposits/recurring-deposits/recurring-deposits-account-view standing instructions', () =>
  standingInstructionTests(StandingInstructionsTabComponent, RecurringDepositsService, 'recurringDepositsAccountData', [
    'standing-instructions',
  ]));

import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'mifosx-recurring-deposits-account-actions',
  templateUrl: './recurring-deposits-account-actions.component.html',
  styleUrls: ['./recurring-deposits-account-actions.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class RecurringDepositsAccountActionsComponent {
  /** Flag object to store possible actions and render appropriate UI to the user */
  actions: Record<string, boolean> = {
    Activate: false,
    'Undo Approval': false,
    Approve: false,
    Reject: false,
    'Withdraw By Client': false,
    'Add Charge': false,
    'Premature Close': false,
    Close: false,
    Deposit: false,
  };

  /**
   * @param {ActivatedRoute} route Activated Route
   */
  constructor(private route: ActivatedRoute) {
    const name = this.route.snapshot.params['name'];
    this.actions[name] = true;
  }
}

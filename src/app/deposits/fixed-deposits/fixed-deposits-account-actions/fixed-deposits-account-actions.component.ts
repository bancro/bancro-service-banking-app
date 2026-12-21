/** Angular Imports */
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

/**
 * Fixed deposits account actions component.
 */
@Component({
  selector: 'mifosx-fixed-deposits-account-actions',
  templateUrl: './fixed-deposits-account-actions.component.html',
  styleUrls: ['./fixed-deposits-account-actions.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FixedDepositsAccountActionsComponent {
  /** Flag object to store possible actions and render appropriate UI to the user */
  actions: Record<string, boolean> = {
    Approve: false,
    Reject: false,
    Activate: false,
    Close: false,
    'Undo Approval': false,
    'Add Charge': false,
    'Premature Close': false,
    'Withdraw By Client': false,
  };

  /**
   * @param {ActivatedRoute} route Activated Route
   */
  constructor(private route: ActivatedRoute) {
    const name = this.route.snapshot.params['name'];
    this.actions[name] = true;
  }
}

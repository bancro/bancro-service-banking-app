/** Angular Imports */
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

/**
 * Savings account actions component.
 */
@Component({
  selector: 'mifosx-saving-account-actions',
  templateUrl: './saving-account-actions.component.html',
  styleUrls: ['./saving-account-actions.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SavingAccountActionsComponent {
  /** Flag object to store possible actions and render appropriate UI to the user */
  actions: Record<string, boolean> = {
    Approve: false,
    Reject: false,
    Withdrawal: false,
    Deposit: false,
    Activate: false,
    Close: false,
    'Undo Approval': false,
    'Post Interest As On': false,
    'Assign Staff': false,
    'Add Charge': false,
    'Unassign Staff': false,
    'Withdraw By Client': false,
    'Apply Annual Fees': false,
    'Hold Amount': false,
    'Block Account': false,
    'Unblock Account': false,
  };

  currencyCode: string;

  /**
   * @param {ActivatedRoute} route Activated Route
   */
  constructor(private route: ActivatedRoute) {
    this.route.data.subscribe((data: { savingsAccountActionData: any }) => {
      if (data.savingsAccountActionData) {
        this.currencyCode = data.savingsAccountActionData.currency.code;
      }
    });
    const name = this.route.snapshot.params['name'];
    this.actions[name] = true;
  }
}

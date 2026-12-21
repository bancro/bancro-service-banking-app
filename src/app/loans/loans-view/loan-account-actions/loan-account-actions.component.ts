/** Angular Imports. */
import {
  AfterViewInit,
  Component,
  OnDestroy,
  TemplateRef,
  ViewChild,
  ViewContainerRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subscription } from 'rxjs';

/**
 * Loan Account Actions component.
 */
@Component({
  selector: 'mifosx-loan-account-actions',
  templateUrl: './loan-account-actions.component.html',
  styleUrls: ['./loan-account-actions.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class LoanAccountActionsComponent implements AfterViewInit, OnDestroy {
  @ViewChild('actionDialog', { static: true }) actionDialog: TemplateRef<any>;
  private dialogRef: MatDialogRef<any>;
  private subscriptions = new Subscription();
  private destroyed = false;
  isSaving = false;
  readonly popupActions = ['Make Repayment', 'Add Collateral', 'Reschedule'];

  get isPopup(): boolean {
    return this.popupActions.includes(this.actionName);
  }
  get loanId(): string {
    return this.route.snapshot.params['loanId'];
  }

  /** flag object to store possible actions and render appropriate UI to the user */
  actions: Record<string, boolean> = {
    Close: false,
    'Undo Approval': false,
    'Write Off': false,
    'Add Collateral': false,
    'Assign Loan Officer': false,
    Foreclosure: false,
    'Prepay Loan': false,
    Reject: false,
    'Disburse to Savings': false,
    'Make Repayment': false,
    'Waive Interest': false,
    'Close (as Rescheduled)': false,
    Reschedule: false,
    'Recovery Payment': false,
    'View Guarantors': false,
    'Create Guarantor': false,
    Disburse: false,
    'Withdrawn by Client': false,
    'Undo Disbursal': false,
    'Undo Last Disbursal': false,
    'Loan Screen Reports': false,
    Approve: false,
    'Add Loan Charge': false,
    'Goodwill Credit': false,
    'Merchant Issued Refund': false,
    'Payout Refund': false,
    'Credit Balance Refund': false,
    'Edit Repayment Schedule': false,
    'Charge-Off': false,
    'Undo Charge-Off': false,
    'Sell Loan': false,
    'Buy Back Loan': false,
  };

  actionButtonData: any;
  actionName: any;

  /**
   * @param route Activated Route.
   */
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private dialog: MatDialog,
    private viewContainerRef: ViewContainerRef,
  ) {
    this.subscriptions.add(
      this.route.data.subscribe((data: { actionButtonData: any }) => {
        this.actionButtonData = data.actionButtonData;
      }),
    );

    this.subscriptions.add(
      this.route.params.subscribe((params) => {
        this.actionName = params['action'];
        if (this.actionName === 'Change Loan Officer') {
          this.actionName = 'Assign Loan Officer';
        }
        for (const key of Object.keys(this.actions)) {
          this.actions[key] = false;
        }
        this.actions[this.actionName] = true;
      }),
    );
  }

  ngAfterViewInit() {
    if (this.isPopup) {
      this.dialogRef = this.dialog.open(this.actionDialog, {
        width: this.actionName === 'Reschedule' ? '760px' : '680px',
        maxWidth: 'calc(100vw - 32px)',
        maxHeight: '92vh',
        viewContainerRef: this.viewContainerRef,
        panelClass: 'bancro-loan-action-dialog',
        ariaLabelledBy: 'loan-action-dialog-title',
        autoFocus: 'dialog',
        restoreFocus: true,
      });
      this.subscriptions.add(
        this.dialogRef.afterClosed().subscribe(() => {
          if (!this.destroyed) {
            this.router.navigate(['../../general'], { relativeTo: this.route });
          }
        }),
      );
    }
  }

  setSaving(value: boolean): void {
    this.isSaving = value;
    if (this.dialogRef) {
      this.dialogRef.disableClose = value;
    }
  }
  closeDialog() {
    if (!this.isSaving) {
      this.dialogRef?.close();
    }
  }

  ngOnDestroy() {
    this.destroyed = true;
    this.subscriptions.unsubscribe();
    this.dialogRef?.close();
  }
}

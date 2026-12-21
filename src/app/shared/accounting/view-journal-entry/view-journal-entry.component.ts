/** Angular Imports */
import { Component, OnInit, Inject, ChangeDetectionStrategy } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

/**
 * View journal entry dialog component.
 */
@Component({
  selector: 'mifosx-view-journal-entry',
  templateUrl: './view-journal-entry.component.html',
  styleUrls: ['./view-journal-entry.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ViewJournalEntryComponent implements OnInit {
  existsPaymentDetails = false;
  /**
   * @param {MatDialogRef} dialogRef Component reference to dialog.
   * @param {any} data Provides journal entry.
   */
  constructor(
    public dialogRef: MatDialogRef<ViewJournalEntryComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) {
    this.data = { ...data, journalEntry: data?.journalEntry || {} };
    this.existsPaymentDetails = !!this.data.journalEntry.transactionDetails?.paymentDetails;
  }

  ngOnInit() {}
}

import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject, Subscription } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { AccountingService } from 'app/accounting/accounting.service';
import { RevertTransactionComponent } from 'app/accounting/revert-transaction/revert-transaction.component';
import { ViewJournalEntryComponent } from '../view-journal-entry/view-journal-entry.component';
@Component({
  selector: 'mifosx-view-journal-entry-transaction',
  templateUrl: './view-journal-entry-transaction.component.html',
  styleUrls: ['./view-journal-entry-transaction.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ViewJournalEntryTransactionComponent implements OnInit, OnDestroy {
  title = '';
  transactionId = '';
  rows: any[] = [];
  page = 0;
  pageSize = 10;
  sortField = 'id';
  ascending = true;
  pending = false;
  refreshing = false;
  needsRefresh = false;
  confirmationOpen = false;
  error = '';
  notice = '';
  reversalId = '';
  private destroyed = new Subject<void>();
  private request: Subscription;
  private refreshRequest: Subscription;
  private closeRequest: Subscription;
  private dialogRef: MatDialogRef<any>;
  constructor(
    private service: AccountingService,
    private route: ActivatedRoute,
    private router: Router,
    public dialog: MatDialog,
    private location: Location,
    private auth: AuthenticationService,
  ) {}
  ngOnInit(): void {
    this.route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.request?.unsubscribe();
      this.refreshRequest?.unsubscribe();
      this.closeRequest?.unsubscribe();
      this.dialogRef?.close();
      this.pending = false;
      this.refreshing = false;
      this.needsRefresh = false;
      this.confirmationOpen = false;
      this.error = '';
      this.notice = '';
      this.reversalId = '';
      this.title = data.title || 'View Transaction';
      this.rows =
        (this.isViewTransfer()
          ? data.transferJournalEntryData?.journalEntryData?.content
          : data.transaction?.pageItems) || [];
      this.rows = this.rows.map((row: any) => ({ ...row }));
      this.transactionId = this.isViewTransaction()
        ? this.rows[0]?.transactionId || this.route.snapshot?.paramMap.get('id') || ''
        : '';
      this.page = 0;
      this.sortRows();
    });
  }
  isViewTransaction(): boolean {
    return this.title === 'View Transaction';
  }
  isViewTransfer(): boolean {
    return this.title === 'View Transfer';
  }
  get first(): any {
    return this.rows[0] || {};
  }
  get canReverse(): boolean {
    const grants = this.auth.getCredentials()?.permissions || [];
    return (
      this.isViewTransaction() &&
      !!this.transactionId &&
      this.rows.length > 0 &&
      this.rows.every((row) => row.manualEntry && !row.reversed && row.transactionId === this.transactionId) &&
      (grants.includes('ALL_FUNCTIONS') || grants.includes('REVERSE_JOURNALENTRY'))
    );
  }
  viewJournalEntry(row: any): void {
    this.dialog.open(ViewJournalEntryComponent, {
      data: { journalEntry: row },
      width: '760px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabelledBy: 'journal-detail-title',
    });
  }
  revertTransaction(): void {
    if (
      !this.canReverse ||
      this.pending ||
      this.refreshing ||
      this.needsRefresh ||
      this.confirmationOpen ||
      this.notice
    ) {
      return;
    }
    this.confirmationOpen = true;
    this.closeRequest?.unsubscribe();
    this.dialogRef = this.dialog.open(RevertTransactionComponent, {
      data: { transactionId: this.transactionId },
      width: '540px',
      maxWidth: 'calc(100vw - 32px)',
      ariaLabelledBy: 'journal-reversal-title',
    });
    this.closeRequest = this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((result: any) => {
        this.confirmationOpen = false;
        if (
          !result?.revert ||
          !this.canReverse ||
          this.pending ||
          this.refreshing ||
          this.needsRefresh ||
          this.notice
        ) {
          return;
        }
        if (typeof result.comments !== 'string' || result.comments.length > 500) {
          this.error = 'Comments must contain no more than 500 characters.';
          return;
        }
        this.pending = true;
        this.error = '';
        this.request = this.service
          .revertTransaction(this.transactionId, result.comments)
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.pending = false)),
          )
          .subscribe({
            next: (response: any) => {
              if (!response?.transactionId) {
                this.notice =
                  'Reversal request submitted for approval. The saved transaction remains unchanged until approval.';
                return;
              }
              this.reversalId = response.transactionId;
              this.rows = this.rows.map((row) => ({ ...row, reversed: true }));
              this.notice = 'The reversal was confirmed. Open the reversal transaction to review its entries.';
            },
            error: () => {
              this.needsRefresh = true;
              this.error = 'The reversal could not be confirmed. Refresh the saved transaction before trying again.';
            },
          });
      });
  }
  refresh(): void {
    if (!this.isViewTransaction() || !this.transactionId || this.pending || this.refreshing) {
      return;
    }
    this.refreshing = true;
    this.error = '';
    this.refreshRequest = this.service
      .getJournalEntry(this.transactionId)
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.refreshing = false)),
      )
      .subscribe({
        next: (result: any) => {
          this.rows = (result?.pageItems || []).map((row: any) => ({ ...row }));
          this.needsRefresh = false;
          this.page = 0;
          this.sortRows();
        },
        error: () => {
          this.needsRefresh = true;
          this.error = 'The saved transaction could not be refreshed. Try again before taking further action.';
        },
      });
  }
  openReversal(): void {
    if (this.reversalId) {
      this.router.navigate(['/accounting/journal-entries/transactions/view', this.reversalId]);
    }
  }
  sort(field: string): void {
    if (!['id', 'glAccountCode', 'glAccountName', 'debit', 'credit'].includes(field)) {
      return;
    }
    this.ascending = this.sortField === field ? !this.ascending : true;
    this.sortField = field;
    this.sortRows();
  }
  private sortRows(): void {
    const numeric = this.sortField === 'debit' || this.sortField === 'credit';
    const value = (row: any) =>
      numeric ? (row.entryType?.value === this.sortField.toUpperCase() ? Number(row.amount) : 0) : row[this.sortField];
    this.rows.sort(
      (a, b) =>
        (numeric
          ? value(a) - value(b)
          : String(value(a) || '').localeCompare(String(value(b) || ''), undefined, { numeric: true })) *
        (this.ascending ? 1 : -1),
    );
  }
  get visibleRows(): any[] {
    return this.rows.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize);
  }
  get start(): number {
    return this.rows.length ? this.page * this.pageSize + 1 : 0;
  }
  get end(): number {
    return Math.min((this.page + 1) * this.pageSize, this.rows.length);
  }
  changePageSize(value: string): void {
    const size = Number(value);
    if ([10, 25, 50].includes(size)) {
      this.pageSize = size;
      this.page = 0;
    }
  }
  previous(): void {
    if (this.page > 0) {
      this.page--;
    }
  }
  next(): void {
    if (this.end < this.rows.length) {
      this.page++;
    }
  }
  goBack(): void {
    if (!this.pending) {
      this.location.back();
    }
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.dialogRef?.close();
  }
}

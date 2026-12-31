import { SettingsService } from 'app/settings/settings.service';
import { formErrorMessage } from 'app/core/http/request-error-message';
import { Component, OnInit, OnDestroy, TemplateRef, ViewContainerRef, ChangeDetectionStrategy } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Subject, Subscription } from 'rxjs';
import { takeUntil, timeout } from 'rxjs/operators';
import { ReconciliationService } from './reconciliation.service';

@Component({
  selector: 'mifosx-reconciliation',
  templateUrl: './reconciliation.component.html',
  styleUrls: ['./reconciliation.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ReconciliationComponent implements OnInit, OnDestroy {
  summary: any;
  batches: any[] = [];
  exceptions: any[] = [];
  selectedBatch: any;
  fromDate = '';
  toDate = '';
  rail = 'NIP';
  simulatorScenario = 'NORMAL';
  loading = false;
  batchesLoading = false;
  exceptionsLoading = false;
  detailLoading = false;
  detailError = '';
  detailTotal = 0;
  detailPageIndex = 0;
  detailPageSize = 10;
  busy = false;
  error = '';
  summaryError = '';
  batchesError = '';
  exceptionsError = '';
  message = '';
  batchTotal = 0;
  batchPageIndex = 0;
  batchPageSize = 10;
  exceptionTotal = 0;
  exceptionPageIndex = 0;
  exceptionPageSize = 10;
  resolutionStatus = 'OPEN';
  resolutionNote = '';
  resolutionError = '';
  resolutionItem: any;
  resolutionAction: 'RESOLVE' | 'REOPEN' = 'RESOLVE';
  resolutionDialog: MatDialogRef<any>;
  private applied: { from: string; to: string; rail: string };
  private summaryRequest: Subscription;
  private batchesRequest: Subscription;
  private exceptionsRequest: Subscription;
  private detailRequest: Subscription;
  private destroyed = new Subject<void>();
  // ngModel must receive stable object identities or its asynchronous updates can keep rendering indefinitely.
  private parsedFromDate: Date = null;
  private parsedToDate: Date = null;
  private parsedFromIso: string;
  private parsedToIso: string;

  batchColumns = ['reference', 'date', 'rail', 'source', 'grossDebit', 'matched', 'exceptions', 'status', 'actions'];
  itemColumns = ['line', 'provider', 'bancro', 'amount', 'status', 'gl', 'resolution'];
  exceptionColumns = ['batch', 'provider', 'reference', 'amount', 'exception', 'resolution', 'actions'];

  constructor(
    private service: ReconciliationService,
    private dialog: MatDialog,
    private viewContainerRef: ViewContainerRef,
    private settingsService: SettingsService,
  ) {
    const configured = this.settingsService.businessDate;
    const today = configured && Number.isFinite(configured.getTime()) ? configured : new Date();
    this.toDate = this.isoDate(today);
    const from = new Date(today);
    from.setDate(from.getDate() - 7);
    this.fromDate = this.isoDate(from);
  }

  get fromDateValue(): Date {
    if (this.parsedFromIso !== this.fromDate) {
      this.parsedFromIso = this.fromDate;
      this.parsedFromDate = this.fromDate ? new Date(this.fromDate + 'T00:00:00') : null;
    }
    return this.parsedFromDate;
  }
  set fromDateValue(value: Date) {
    this.fromDate = value && Number.isFinite(value.getTime()) ? this.isoDate(value) : '';
  }
  get toDateValue(): Date {
    if (this.parsedToIso !== this.toDate) {
      this.parsedToIso = this.toDate;
      this.parsedToDate = this.toDate ? new Date(this.toDate + 'T00:00:00') : null;
    }
    return this.parsedToDate;
  }
  set toDateValue(value: Date) {
    this.toDate = value && Number.isFinite(value.getTime()) ? this.isoDate(value) : '';
  }

  ngOnInit(): void {
    this.refresh();
  }

  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.resolutionDialog?.close();
  }

  refresh(reset: boolean = true): void {
    if (!this.validDates()) {
      return;
    }
    this.error = '';
    if (reset) {
      this.batchPageIndex = 0;
      this.exceptionPageIndex = 0;
      this.selectedBatch = null;
      this.detailRequest?.unsubscribe();
      this.detailLoading = false;
      this.detailError = '';
      this.detailTotal = 0;
      this.applied = { from: this.fromDate, to: this.toDate, rail: this.rail };
    }
    this.applied = this.applied || { from: this.fromDate, to: this.toDate, rail: this.rail };
    this.loadSummary();
    this.loadBatches();
    this.loadExceptions();
  }

  loadSummary(): void {
    this.summaryRequest?.unsubscribe();
    this.loading = true;
    this.summaryError = '';
    this.summary = null;
    const scope = this.applied;
    this.summaryRequest = this.service
      .summary(scope.from, scope.to, scope.rail)
      .pipe(timeout(15000), takeUntil(this.destroyed))
      .subscribe({
        next: (x) => {
          this.summary = x;
          this.loading = false;
        },
        error: (e) => {
          this.summaryError = this.errorText(e, 'Unable to load reconciliation summary');
          this.loading = false;
        },
      });
  }

  loadBatches(): void {
    this.batchesRequest?.unsubscribe();
    this.batchesLoading = true;
    this.batchesError = '';
    this.batches = [];
    const scope = this.applied;
    this.batchesRequest = this.service
      .batchPage(scope.from, scope.to, scope.rail, this.batchPageIndex * this.batchPageSize, this.batchPageSize)
      .pipe(timeout(15000), takeUntil(this.destroyed))
      .subscribe({
        next: (x) => {
          this.batches = x.pageItems || [];
          this.batchTotal = x.totalFilteredRecords;
          this.batchesLoading = false;
        },
        error: (e) => {
          this.batchesError = this.errorText(e, 'Unable to load settlement batches');
          this.batchesLoading = false;
          this.batchTotal = 0;
        },
      });
  }

  loadExceptions(reset: boolean = false): void {
    if (reset) {
      this.exceptionPageIndex = 0;
    }
    this.exceptionsRequest?.unsubscribe();
    this.exceptionsLoading = true;
    this.exceptionsError = '';
    this.exceptions = [];
    const scope = this.applied;
    this.exceptionsRequest = this.service
      .exceptionPage(
        scope.from,
        scope.to,
        scope.rail,
        this.resolutionStatus,
        this.exceptionPageIndex * this.exceptionPageSize,
        this.exceptionPageSize,
      )
      .pipe(timeout(15000), takeUntil(this.destroyed))
      .subscribe({
        next: (x) => {
          this.exceptions = x.pageItems || [];
          this.exceptionTotal = x.totalFilteredRecords;
          this.exceptionsLoading = false;
        },
        error: (e) => {
          this.exceptionsError = this.errorText(e, 'Unable to load reconciliation exceptions');
          this.exceptionsLoading = false;
          this.exceptionTotal = 0;
        },
      });
  }

  changeBatchPage(event: PageEvent): void {
    this.batchPageIndex = event.pageIndex;
    this.batchPageSize = event.pageSize;
    this.loadBatches();
  }

  changeExceptionPage(event: PageEvent): void {
    this.exceptionPageIndex = event.pageIndex;
    this.exceptionPageSize = event.pageSize;
    this.loadExceptions();
  }

  selectBatch(batch: any, resetPage: boolean = true): void {
    this.detailRequest?.unsubscribe();
    if (resetPage) {
      this.detailPageIndex = 0;
      this.detailTotal = 0;
    }
    this.detailLoading = true;
    this.selectedBatch = { ...batch, items: [] };
    this.detailError = '';
    this.detailRequest = this.service
      .batchLinesPage(batch.id, this.detailPageIndex * this.detailPageSize, this.detailPageSize)
      .pipe(timeout(15000), takeUntil(this.destroyed))
      .subscribe({
        next: (x) => {
          this.selectedBatch = { ...x.batch, items: x.pageItems || [] };
          this.detailTotal = x.totalFilteredRecords;
          this.detailLoading = false;
        },
        error: (e) => {
          this.detailError = this.errorText(e, 'Unable to load settlement lines');
          this.detailLoading = false;
        },
      });
  }

  changeDetailPage(event: PageEvent): void {
    this.detailPageIndex = event.pageIndex;
    this.detailPageSize = event.pageSize;
    this.selectBatch(this.selectedBatch, false);
  }

  generateSimulatorBatch(): void {
    if (this.busy || !this.validDates()) {
      return;
    }
    if (this.rail !== 'NIP' && this.rail !== 'NPS') {
      this.error = 'Simulator settlement generation supports NIP or NPS only.';
      return;
    }
    this.message = '';
    this.error = '';
    this.busy = true;
    const rail = this.rail;
    this.service
      .generateSimulatorBatch(this.toDate, this.simulatorScenario, rail)
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: (x) => {
          this.busy = false;
          this.refresh();
          this.selectBatch(x);
          this.message = `Settlement batch ${x.batchReference} generated from successful unsettled ${rail} transactions.`;
        },
        error: (e) => {
          this.error = this.errorText(
            e,
            'Unable to generate a batch. Check that the selected date has successful, unsettled payments on this rail.',
          );
          this.busy = false;
        },
      });
  }

  reconcile(batch: any): void {
    if (this.busy) {
      return;
    }
    this.message = '';
    this.error = '';
    this.busy = true;
    this.service
      .reconcile(batch.id)
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: (x) => {
          this.busy = false;
          this.selectBatch(x);
          this.message = `${x.batchReference} reconciled: ${x.matchedCount} matched, ${x.exceptionCount} exception(s).`;
          this.refresh(false);
        },
        error: (e) => {
          this.error = this.errorText(e, 'Reconciliation failed');
          this.busy = false;
        },
      });
  }

  openResolution(item: any, template: TemplateRef<any>, action: 'RESOLVE' | 'REOPEN' = 'RESOLVE'): void {
    if (this.busy || this.resolutionDialog) {
      return;
    }
    this.resolutionItem = item;
    this.resolutionAction = action;
    this.resolutionNote = '';
    this.resolutionError = '';
    this.resolutionDialog = this.dialog.open(template, {
      width: '600px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '92vh',
      panelClass: 'bancro-payment-dialog',
      ariaLabelledBy: 'resolution-title',
      viewContainerRef: this.viewContainerRef,
    });
    this.resolutionDialog
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe(() => {
        this.resolutionDialog = null;
      });
  }

  closeResolution(): void {
    if (!this.busy) {
      this.resolutionDialog?.close();
    }
  }

  saveResolution(): void {
    const note = this.resolutionNote.trim();
    if (this.busy || !this.resolutionItem || !note || note.length > 2000) {
      return;
    }
    this.busy = true;
    this.resolutionError = '';
    this.resolutionDialog.disableClose = true;
    this.service
      .resolveException(this.resolutionItem.id, this.resolutionAction, note)
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: () => {
          this.busy = false;
          this.resolutionDialog.disableClose = false;
          this.closeResolution();
          this.message =
            this.resolutionAction === 'RESOLVE'
              ? 'Exception acknowledged and retained in the audit trail.'
              : 'Exception reopened.';
          this.loadExceptions(true);
          this.loadSummary();
          if (this.selectedBatch) {
            this.selectBatch(this.selectedBatch);
          }
        },
        error: (e) => {
          this.busy = false;
          this.resolutionDialog.disableClose = false;
          this.resolutionError = this.errorText(e, 'Unable to update exception');
        },
      });
  }

  private validDates(): boolean {
    const valid = (value: string) =>
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      !isNaN(Date.parse(value)) &&
      new Date(value).toISOString().slice(0, 10) === value;
    if (!valid(this.fromDate) || !valid(this.toDate) || this.toDate < this.fromDate) {
      this.error = 'Choose valid From and To dates, with To on or after From.';
      return false;
    }
    return true;
  }

  private isoDate(date: Date): string {
    return `${date.getFullYear()}-${`${date.getMonth() + 1}`.padStart(2, '0')}-${`${date.getDate()}`.padStart(2, '0')}`;
  }

  private errorText(e: any, fallback: string): string {
    if (e?.name === 'TimeoutError') {
      return (
        fallback + ': the service did not respond within 15 seconds. Other sections remain available. Try Refresh.'
      );
    }
    return formErrorMessage(e, 'Reconciliation / ' + fallback);
  }
}

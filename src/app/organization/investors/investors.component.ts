import { Component, OnDestroy, OnInit, TemplateRef, ChangeDetectionStrategy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { ExternalAssetOwnerService } from 'app/loans/services/external-asset-owner.service';

@Component({
  selector: 'mifosx-investors',
  templateUrl: './investors.component.html',
  styleUrls: ['./investors.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class InvestorsComponent implements OnInit, OnDestroy {
  text = '';
  effectiveFrom = '';
  effectiveTo = '';
  settlementFrom = '';
  settlementTo = '';
  rows: any[] = [];
  total = 0;
  page = 0;
  pageSize = 10;
  loading = false;
  searched = false;
  reviewing = false;
  saving = false;
  uncertain = false;
  error = '';
  notice = '';
  selected: any;
  amountFields = [
    { key: 'totalPrincipalOutstanding', label: 'Principal outstanding' },
    { key: 'totalInterestOutstanding', label: 'Interest outstanding' },
    { key: 'totalFeeChargesOutstanding', label: 'Fees outstanding' },
    { key: 'totalPenaltyChargesOutstanding', label: 'Penalties outstanding' },
    { key: 'totalOutstanding', label: 'Total outstanding' },
    { key: 'totalOverpaid', label: 'Overpaid' },
  ];
  private scope = '';
  private destroyed = new Subject<void>();
  constructor(
    private service: ExternalAssetOwnerService,
    private auth: AuthenticationService,
    private dialog: MatDialog,
  ) {}
  get canRead(): boolean {
    return !!this.auth.getCredentials();
  }
  get canCancel(): boolean {
    const p = this.auth.getCredentials()?.permissions || [];
    return p.includes('ALL_FUNCTIONS') || p.includes('CANCEL_ASSET_OWNER_TRANSACTION');
  }
  ngOnInit(): void {
    this.search();
  }
  private dateValid(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }
    const d = new Date(value + 'T00:00:00Z');
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
  }
  get valid(): boolean {
    return (
      this.canRead &&
      this.text.trim().length <= 200 &&
      [this.effectiveFrom, this.effectiveTo, this.settlementFrom, this.settlementTo].every(
        (x) => !x || this.dateValid(x),
      ) &&
      (!this.effectiveFrom || !this.effectiveTo || this.effectiveFrom <= this.effectiveTo) &&
      (!this.settlementFrom || !this.settlementTo || this.settlementFrom <= this.settlementTo)
    );
  }
  filters(): any {
    const p: any = {};
    if (this.text.trim()) {
      p.text = this.text.trim();
    }
    if (this.effectiveFrom) {
      p.effectiveFromDate = this.effectiveFrom;
    }
    if (this.effectiveTo) {
      p.effectiveToDate = this.effectiveTo;
    }
    // The API's submitted* names actually filter settlementDate in the repository.
    if (this.settlementFrom) {
      p.submittedFromDate = this.settlementFrom;
    }
    if (this.settlementTo) {
      p.submittedToDate = this.settlementTo;
    }
    return p;
  }
  get stale(): boolean {
    return this.searched && this.scope !== JSON.stringify(this.filters());
  }
  get totalPages(): number {
    return Math.max(1, Math.ceil(this.total / this.pageSize));
  }
  get firstRow(): number {
    return this.rows.length ? this.page * this.pageSize + 1 : 0;
  }
  get lastRow(): number {
    return this.rows.length ? this.page * this.pageSize + this.rows.length : 0;
  }
  search(): void {
    this.loadPage(0);
  }
  loadPage(page: number): void {
    if (
      !this.valid ||
      this.loading ||
      this.saving ||
      this.reviewing ||
      ![10, 25, 50].includes(this.pageSize) ||
      !Number.isSafeInteger(page) ||
      page < 0 ||
      (page > 0 && (!this.searched || this.stale || page >= this.totalPages))
    ) {
      return;
    }
    const request = this.filters();
    const size = this.pageSize;
    this.loading = true;
    this.error = '';
    this.rows = [];
    this.searched = false;
    this.service
      .searchExternalAssetOwnerTransfer({ request, page, size })
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (result) => {
          if (!this.canRead) {
            this.total = 0;
            return;
          }
          if (
            !result ||
            !Array.isArray(result.content) ||
            !Number.isSafeInteger(result.totalElements) ||
            result.totalElements < 0 ||
            result.content.length > size ||
            result.content.length > result.totalElements ||
            result.content.some(
              (x: any) =>
                !x || !Number.isSafeInteger(x.transferId) || x.transferId <= 0 || typeof x.status !== 'string',
            )
          ) {
            this.error = 'Transfer results could not be read. Run the search again.';
            this.total = 0;
            return;
          }
          this.rows = result.content;
          this.total = result.totalElements;
          this.page = page;
          this.scope = JSON.stringify(request);
          this.searched = true;
        },
        error: () => {
          this.total = 0;
          this.error = 'Investor transfers could not be loaded. Try again.';
        },
      });
  }
  pageSizeChanged(): void {
    if (!this.stale) {
      this.loadPage(0);
    }
  }
  reset(): void {
    if (this.loading || this.saving || this.reviewing) {
      return;
    }
    this.text = '';
    this.effectiveFrom = '';
    this.effectiveTo = '';
    this.settlementFrom = '';
    this.settlementTo = '';
    this.search();
  }
  showDetails(row: any, template: TemplateRef<any>): void {
    if (!this.canRead || !this.rows.includes(row) || this.loading || this.reviewing || this.saving) {
      return;
    }
    this.selected = JSON.parse(JSON.stringify(row));
    this.dialog.open(template, { width: '720px', maxWidth: '94vw', ariaLabel: 'Investor transfer details' });
  }
  canCancelRow(row: any): boolean {
    return (
      this.canRead &&
      this.canCancel &&
      !this.loading &&
      !this.saving &&
      !this.uncertain &&
      !this.stale &&
      this.rows.includes(row) &&
      row.status === 'PENDING'
    );
  }
  cancelPendingSale(row: any, template: TemplateRef<any>): void {
    if (!this.canCancelRow(row) || this.reviewing) {
      return;
    }
    const fingerprint = JSON.stringify(row);
    this.selected = JSON.parse(fingerprint);
    this.reviewing = true;
    this.dialog
      .open(template, { width: '600px', maxWidth: '94vw', ariaLabel: 'Cancel pending asset transfer' })
      .afterClosed()
      .pipe(
        takeUntil(this.destroyed),
        finalize(() => (this.reviewing = false)),
      )
      .subscribe((confirmed) => {
        if (confirmed !== true) {
          return;
        }
        if (!this.canCancelRow(row) || fingerprint !== JSON.stringify(row)) {
          this.error = 'The transfer or your access changed. Refresh and review it again.';
          return;
        }
        this.saving = true;
        this.error = '';
        this.notice = '';
        this.service
          .executeExternalAssetOwnerTransferCommand(
            String(row.transferId),
            { transferExternalId: row.transferExternalId },
            'cancel',
          )
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.saving = false)),
          )
          .subscribe({
            next: (result) => {
              this.uncertain = true;
              if (result && (result.commandId || result.resourceId)) {
                this.notice =
                  'Cancellation request received. Check approval status and refresh the transfer before taking further action.';
              } else {
                this.error =
                  'The cancellation outcome could not be confirmed. Check the transfer and approval history before retrying.';
              }
            },
            error: (err) => {
              this.uncertain = ![400, 401, 403, 404, 409, 422].includes(err?.status);
              this.error = this.uncertain
                ? 'The cancellation outcome is uncertain. Check the transfer and approval history before retrying.'
                : 'The cancellation was rejected. Refresh the transfer and review its status and your access.';
            },
          });
      });
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }
}

import { Directive, OnDestroy, OnInit, TemplateRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject, Subscription, forkJoin } from 'rxjs';
import { finalize, switchMap, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { AccountingService } from '../accounting.service';
import { closureDate } from '../closing-entries/closure-date';
@Directive()
export abstract class ProvisionWorkspaceDirective implements OnInit, OnDestroy {
  mode: 'list' | 'detail' | 'journal' = 'list';
  entry: any = {};
  entryId = '';
  rows: any[] = [];
  total = 0;
  page = 0;
  pageSize = 10;
  loading = false;
  pending = false;
  confirming = false;
  uncertain = false;
  error = '';
  notice = '';
  search = '';
  officeId = '';
  productId = '';
  categoryId = '';
  officeData: any[] = [];
  loanProductData: any[] = [];
  categoryData: any[] = [];
  applied: any = {};
  action: 'recreate' | 'journal' = 'recreate';
  selected: any;
  readonly date = closureDate;
  private destroyed = new Subject<void>();
  private routeChanged = new Subject<void>();
  private request: Subscription;
  private dialogRef: MatDialogRef<any>;
  constructor(
    protected service: AccountingService,
    protected route: ActivatedRoute,
    protected router: Router,
    protected dialog: MatDialog,
    protected auth: AuthenticationService,
  ) {}
  ngOnInit(): void {
    this.route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.routeChanged.next();
      this.request?.unsubscribe();
      this.dialogRef?.close();
      this.loading = false;
      this.pending = false;
      this.confirming = false;
      this.uncertain = false;
      this.error = '';
      this.notice = '';
      this.search = '';
      this.officeId = '';
      this.productId = '';
      this.categoryId = '';
      this.applied = {};
      this.page = 0;
      this.pageSize = 10;
      this.entry = data.provisioningEntry || {};
      this.entryId = String(this.entry.id || this.route.snapshot?.paramMap.get('id') || '');
      this.officeData = data.office || [];
      this.loanProductData = data.loanProducts || [];
      this.categoryData = data.provisioningCategories || [];
      this.accept(
        this.mode === 'list'
          ? data.provisioningEntries
          : this.mode === 'detail'
          ? data.provisioningEntryEntries
          : data.provisioningJournalEntries,
      );
    });
  }
  get title(): string {
    return this.mode === 'list'
      ? 'Provisioning entries'
      : this.mode === 'detail'
      ? 'Provision details'
      : 'Provision journal entries';
  }
  has(permission: string): boolean {
    const grants = this.auth.getCredentials()?.permissions || [];
    return grants.includes('ALL_FUNCTIONS') || grants.includes(permission);
  }
  get visibleRows(): any[] {
    const term = this.search.trim().toLowerCase();
    return !term
      ? this.rows
      : this.rows.filter((row) =>
          [
            row.id,
            row.createdUser,
            this.date(row.createdDate),
            row.officeName,
            row.productName,
            row.categoryName,
            row.glAccountName,
            row.glAccountCode,
            row.transactionId,
          ].some((value) =>
            String(value || '')
              .toLowerCase()
              .includes(term),
          ),
        );
  }
  get start(): number {
    return this.total ? this.page * this.pageSize + 1 : 0;
  }
  get end(): number {
    return Math.min((this.page + 1) * this.pageSize, this.total);
  }
  accept(result: any): void {
    this.rows = (result?.pageItems || []).map((row: any) => ({ ...row }));
    this.total = Number(result?.totalFilteredRecords || 0);
  }
  applyFilters(): void {
    if (this.pending || this.confirming) {
      return;
    }
    for (const [value, options] of [
      [this.officeId, this.officeData],
      [this.productId, this.loanProductData],
      [this.categoryId, this.categoryData],
    ] as [string, any[]][]) {
      if (value && !options.some((option) => String(option.id) === String(value))) {
        this.error = 'Choose filters from the available options.';
        return;
      }
    }
    this.applied = { officeId: this.officeId, productId: this.productId, categoryId: this.categoryId };
    this.page = 0;
    this.load();
  }
  resetFilters(): void {
    this.officeId = '';
    this.productId = '';
    this.categoryId = '';
    this.search = '';
    this.applyFilters();
  }
  setPage(page: number): void {
    if (
      !this.loading &&
      !this.pending &&
      !this.confirming &&
      Number.isInteger(page) &&
      page >= 0 &&
      (page === 0 || page * this.pageSize < this.total)
    ) {
      this.page = page;
      this.load();
    }
  }
  setSize(size: any): void {
    const value = Number(size);
    if ([10, 25, 50, 100].includes(value) && !this.pending && !this.confirming) {
      this.pageSize = value;
      this.page = 0;
      this.load();
    }
  }
  load(): void {
    if (this.pending || this.confirming) {
      return;
    }
    this.request?.unsubscribe();
    this.loading = true;
    this.error = '';
    this.rows = [];
    const query =
      this.mode === 'list'
        ? this.service.getProvisioningEntries(this.page, this.pageSize)
        : this.mode === 'detail'
        ? this.service.getProvisioningEntryEntries(this.entryId, this.page, this.pageSize, this.applied)
        : this.service.getProvisioningJournalEntries(this.entryId, this.page, this.pageSize);
    const requests: any =
      this.mode === 'detail'
        ? forkJoin({ page: query, entry: this.service.getProvisioningEntry(this.entryId) })
        : query;
    this.request = requests
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        takeUntil(this.routeChanged),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (data: any) => {
          this.accept(this.mode === 'detail' ? data.page : data);
          if (this.mode === 'detail') {
            this.entry = data.entry || {};
          }
          this.uncertain = false;
        },
        error: () => {
          this.rows = [];
          this.total = 0;
          this.error = 'Unable to load provisioning records. Refresh to try again.';
        },
      });
  }
  canAct(row: any, action: 'recreate' | 'journal'): boolean {
    return (
      !!row?.id &&
      row.journalEntry === false &&
      this.has(action === 'recreate' ? 'RECREATE_PROVISIONENTRIES' : 'CREATE_PROVISIONJOURNALENTRIES') &&
      !this.loading &&
      !this.pending &&
      !this.confirming &&
      !this.uncertain &&
      !this.notice
    );
  }
  review(row: any, action: 'recreate' | 'journal', template: TemplateRef<any>): void {
    if (!this.canAct(row, action)) {
      return;
    }
    this.selected = { ...row };
    this.action = action;
    this.confirming = true;
    this.dialogRef = this.dialog.open(template, {
      width: '560px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel: action === 'recreate' ? 'Review provision recreation' : 'Review provision journal creation',
      autoFocus: 'first-tabbable',
    });
    const id = String(row.id);
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed), takeUntil(this.routeChanged))
      .subscribe((confirmed) => {
        this.confirming = false;
        if (confirmed !== true || !this.canAct(row, action)) {
          return;
        }
        this.pending = true;
        this.error = '';
        this.service
          .getProvisioningEntry(id)
          .pipe(
            timeout(30000),
            switchMap((latest: any) => {
              if (
                String(latest?.id) !== id ||
                latest.journalEntry !== false ||
                !this.has(action === 'recreate' ? 'RECREATE_PROVISIONENTRIES' : 'CREATE_PROVISIONJOURNALENTRIES')
              ) {
                throw new Error('The provision state or permission changed. Refresh before continuing.');
              }
              return action === 'recreate'
                ? this.service.recreateProvisioningEntries(id)
                : this.service.createProvisioningJournalEntries(id);
            }),
            timeout(30000),
            takeUntil(this.destroyed),
            takeUntil(this.routeChanged),
            finalize(() => (this.pending = false)),
          )
          .subscribe({
            next: (result: any) => {
              this.notice =
                result?.rollbackTransaction === true
                  ? 'Awaiting independent approval. Journal posting has not been completed.'
                  : result?.resourceId
                  ? 'Request accepted. Refresh to review the latest provision state.'
                  : 'Request received for processing or approval. Completion is not confirmed.';
            },
            error: (error: any) => {
              this.uncertain = ![400, 401, 403, 404, 409, 422].includes(error?.status);
              this.error = 'The request could not be confirmed. Refresh and review the provision before trying again.';
            },
          });
      });
  }
  closeReview(value: boolean): void {
    this.dialogRef?.close(value);
  }
  back(): void {
    if (!this.pending && !this.confirming) {
      this.router.navigate(['/accounting/provisioning-entries']);
    }
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.routeChanged.complete();
    this.dialogRef?.close();
  }
}

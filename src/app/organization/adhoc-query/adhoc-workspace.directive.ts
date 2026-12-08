import { Directive, OnDestroy, OnInit, TemplateRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AbstractControl, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { OrganizationService } from '../organization.service';

@Directive()
export abstract class AdhocWorkspaceDirective implements OnInit, OnDestroy {
  abstract mode: string;
  entries: any[] = [];
  record: any;
  frequencies: any[] = [];
  name = '';
  query = '';
  tableName = '';
  tableFields = '';
  email = '';
  frequency: number | null = null;
  every: number | null = null;
  active = false;
  search = '';
  page = 0;
  pageSize = 10;
  ascending = true;
  loaded = false;
  loading = false;
  pending = false;
  confirming = false;
  uncertain = false;
  error = '';
  notice = '';
  reviewData: any;
  private original = '';
  private destroyed = new Subject<void>();
  constructor(
    protected route: ActivatedRoute,
    protected service: OrganizationService,
    protected auth: AuthenticationService,
    protected dialog: MatDialog,
    protected router: Router,
  ) {}
  permission(action: string): boolean {
    const p = this.auth.getCredentials()?.permissions || [];
    return p.includes('ALL_FUNCTIONS') || p.includes(action + '_ADHOC');
  }
  get canWrite(): boolean {
    return this.permission(this.mode === 'create' ? 'CREATE' : 'UPDATE');
  }
  get locked(): boolean {
    return this.loading || this.pending || this.confirming || this.uncertain || !!this.notice;
  }
  get title(): string {
    return this.mode === 'list'
      ? 'Ad-hoc queries'
      : this.mode === 'create'
      ? 'Create an ad-hoc query'
      : this.mode === 'edit'
      ? 'Edit ad-hoc query'
      : this.name || 'Ad-hoc query';
  }
  ngOnInit(): void {
    this.route.data
      .pipe(takeUntil(this.destroyed))
      .subscribe((data) =>
        this.accept(
          this.mode === 'list'
            ? data.adhocQueries
            : this.mode === 'create'
            ? data.adhocQueryTemplate
            : this.mode === 'edit'
            ? data.adhocQueryAndTemplate
            : data.adhocQuery,
        ),
      );
  }
  accept(data: any): void {
    this.loaded = false;
    this.error = '';
    if (this.mode === 'list') {
      if (!Array.isArray(data)) {
        this.error = 'Queries could not be read. Reload the directory.';
        return;
      }
      this.entries = data.map((x) => ({ ...x }));
      this.loaded = true;
      return;
    }
    if (
      !data ||
      !Array.isArray(data.reportRunFrequencies) ||
      (this.mode !== 'create' && !Number.isSafeInteger(data.id))
    ) {
      this.error = 'Query details could not be read. Reload the page.';
      return;
    }
    this.record = this.mode === 'create' ? null : { ...data };
    this.frequencies = data.reportRunFrequencies.filter((x: any) => x && [1, 2, 3, 4, 5].includes(x.id));
    this.name = data.name || '';
    this.query = data.query || '';
    this.tableName = data.tableName || '';
    this.tableFields = data.tableFields || '';
    this.email = data.email || '';
    this.frequency = data.reportRunFrequency ?? null;
    this.every = data.reportRunEvery ?? null;
    this.active = data.isActive === true;
    this.loaded = true;
    this.original = JSON.stringify(this.payload());
  }
  reload(): void {
    if (this.locked) {
      return;
    }
    this.loading = true;
    this.error = '';
    const call =
      this.mode === 'list'
        ? this.service.getAdhocQueries()
        : this.mode === 'create'
        ? this.service.getAdhocQueryTemplate()
        : this.service.getAdhocQueryAndTemplate(String(this.record?.id || this.route.snapshot.params['id']));
    call
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (data) => this.accept(data),
        error: () => (this.error = 'Query data is unavailable. Try again.'),
      });
  }
  frequencyLabel(id: number): string {
    return (
      ({ 1: 'Daily', 2: 'Weekly', 3: 'Monthly', 4: 'Yearly', 5: 'Custom interval' } as any)[id] ||
      'Every scheduled job run'
    );
  }
  get filtered(): any[] {
    const q = this.search.trim().toLowerCase();
    return this.entries
      .filter((x) => `${x.name} ${x.tableName} ${x.email || ''}`.toLowerCase().includes(q))
      .sort((a, b) => (this.ascending ? 1 : -1) * String(a.name).localeCompare(String(b.name)));
  }
  get visibleRows(): any[] {
    return this.filtered.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize);
  }
  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filtered.length / this.pageSize));
  }
  setPage(page: number): void {
    if (Number.isSafeInteger(page) && page >= 0 && page < this.totalPages) {
      this.page = page;
    }
  }
  get valid(): boolean {
    return (
      this.loaded &&
      this.canWrite &&
      this.name.trim().length > 0 &&
      this.name.length <= 100 &&
      this.query.trim().length > 0 &&
      this.query.length <= 2000 &&
      this.tableName.trim().length > 0 &&
      this.tableName.length <= 100 &&
      this.tableFields.trim().length > 0 &&
      this.tableFields.length <= (this.mode === 'create' ? 1000 : 2000) &&
      this.email.length <= 500 &&
      (!this.email.trim() || Validators.email({ value: this.email.trim() } as AbstractControl) === null) &&
      (this.frequency === null || this.frequencies.some((x) => x.id === this.frequency)) &&
      (this.frequency !== 5 || (Number.isSafeInteger(this.every) && this.every > 0))
    );
  }
  get dirty(): boolean {
    return this.original !== JSON.stringify(this.payload());
  }
  payload(): any {
    const value: any = {
      name: this.name.trim(),
      query: this.query.trim(),
      tableName: this.tableName.trim(),
      tableFields: this.tableFields.trim(),
      email: this.email.trim(),
      isActive: this.active,
    };
    if (this.frequency !== null) {
      value.reportRunFrequency = this.frequency;
    } else if (this.record?.reportRunFrequency != null) {
      value.reportRunFrequency = null;
    }
    if (this.frequency === 5) {
      value.reportRunEvery = this.every;
    }
    return value;
  }
  discard(): void {
    if (!this.locked && this.record) {
      this.accept(this.record);
    }
  }
  review(template: TemplateRef<any>): void {
    if (!this.valid || this.locked || this.mode === 'view' || (this.mode === 'edit' && !this.dirty)) {
      return;
    }
    const value = this.payload();
    const recordId = this.record?.id;
    const fingerprint = JSON.stringify(value);
    this.reviewData = value;
    this.confirming = true;
    this.dialog
      .open(template, { width: '720px', maxWidth: '94vw', ariaLabel: 'Review ad-hoc query', autoFocus: true })
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((confirmed) => {
        this.confirming = false;
        if (
          confirmed !== true ||
          !this.valid ||
          this.locked ||
          recordId !== this.record?.id ||
          fingerprint !== JSON.stringify(this.payload())
        ) {
          return;
        }
        this.pending = true;
        this.error = '';
        const call =
          this.mode === 'create'
            ? this.service.createAdhocQuery(value)
            : this.service.updateAdhocQuery(this.record.id, value);
        call
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.pending = false)),
          )
          .subscribe({
            next: (result) => {
              if (result?.commandId && !result?.resourceId) {
                this.notice = 'The request is awaiting approval. The saved configuration has not been confirmed.';
                return;
              }
              const id = result?.resourceId || this.record?.id;
              if (!Number.isSafeInteger(id)) {
                this.uncertain = true;
                this.error = 'The save result could not be confirmed. Check the directory before retrying.';
                return;
              }
              this.notice = 'Configuration saved.';
              this.router.navigate(['/organization/adhoc-query', id]);
            },
            error: (error) => this.failed(error),
          });
      });
  }
  remove(template: TemplateRef<any>): void {
    if (this.locked || !this.record || !this.permission('DELETE')) {
      return;
    }
    const id = this.record.id;
    this.confirming = true;
    this.dialog
      .open(template, { width: '540px', maxWidth: '94vw', ariaLabel: 'Remove ad-hoc query', autoFocus: true })
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((confirmed) => {
        this.confirming = false;
        if (confirmed !== true || this.locked || !this.permission('DELETE') || this.record?.id !== id) {
          return;
        }
        this.pending = true;
        this.error = '';
        this.service
          .deleteAdhocQuery(String(id))
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.pending = false)),
          )
          .subscribe({
            next: (result) => {
              if (result?.commandId && !result?.resourceId) {
                this.notice = 'Removal is awaiting approval.';
                return;
              }
              this.notice = 'Query removed.';
              this.router.navigate(['/organization/adhoc-query']);
            },
            error: (error) => this.failed(error),
          });
      });
  }
  private failed(error: any): void {
    this.uncertain = error?.name === 'TimeoutError' || !error?.status || error.status >= 500;
    this.error = this.uncertain
      ? 'The result is uncertain. Check the directory and approval queue before retrying.'
      : 'The request was rejected. Review the values and your permissions.';
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }
}

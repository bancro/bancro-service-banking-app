import { Directive, OnInit, OnDestroy, TemplateRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { OrganizationService } from '../organization.service';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { ConfigurationWizardService } from 'app/configuration-wizard/configuration-wizard.service';

@Directive()
export abstract class FundsWorkspaceDirective implements OnInit, OnDestroy {
  mode: 'list' | 'create' | 'edit' | 'view' = 'list';
  rows: any[] = [];
  record: any;
  name = '';
  externalId = '';
  query = '';
  page = 0;
  pageSize = 10;
  descending = false;
  loaded = false;
  loading = false;
  pending = false;
  confirming = false;
  uncertain = false;
  notice = '';
  error = '';
  private destroyed = new Subject<void>();
  private dialogRef: MatDialogRef<any>;
  constructor(
    protected route: ActivatedRoute,
    protected service: OrganizationService,
    protected router: Router,
    protected dialog: MatDialog,
    protected auth: AuthenticationService,
    protected wizard: ConfigurationWizardService,
  ) {}
  get title(): string {
    return this.mode === 'list'
      ? 'Funds'
      : this.mode === 'create'
      ? 'Create a fund'
      : this.mode === 'edit'
      ? 'Edit fund'
      : 'Fund details';
  }
  get guide(): boolean {
    return !!this.wizard.showManageFunds;
  }
  get locked(): boolean {
    return this.loading || this.pending || this.confirming || this.uncertain || !!this.notice;
  }
  has(permission: string): boolean {
    const p = this.auth.getCredentials()?.permissions || [];
    return p.includes('ALL_FUNCTIONS') || p.includes(permission);
  }
  get canSave(): boolean {
    return this.has(this.mode === 'create' ? 'CREATE_FUND' : 'UPDATE_FUND');
  }
  get valid(): boolean {
    return this.loaded && !!this.name.trim() && this.name.trim().length <= 100 && this.externalId.trim().length <= 100;
  }
  get dirty(): boolean {
    return this.name.trim() !== (this.record?.name || '') || this.externalId.trim() !== (this.record?.externalId || '');
  }
  get filtered(): any[] {
    const q = this.query.trim().toLowerCase();
    return this.rows
      .filter((row) =>
        [row.name, row.externalId, row.id].some((v) =>
          String(v ?? '')
            .toLowerCase()
            .includes(q),
        ),
      )
      .sort((a, b) => (this.descending ? -1 : 1) * a.name.localeCompare(b.name));
  }
  get visibleRows(): any[] {
    return this.filtered.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize);
  }
  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filtered.length / this.pageSize));
  }
  filter(): void {
    this.page = 0;
  }
  ngOnInit(): void {
    if (this.mode === 'create') {
      this.loaded = true;
      return;
    }
    this.route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      if (this.mode === 'list') {
        this.acceptRows(data.funds);
      } else {
        this.acceptRecord(data.fundData);
      }
    });
  }
  acceptRows(rows: any): void {
    if (!Array.isArray(rows) || rows.some((row) => !row?.id || typeof row.name !== 'string')) {
      this.loaded = false;
      this.error = 'Funds could not be read. Refresh before continuing.';
      return;
    }
    this.rows = rows.map((row) => ({ ...row }));
    this.loaded = true;
    this.page = 0;
  }
  acceptRecord(row: any): void {
    if (!row?.id || typeof row.name !== 'string') {
      this.loaded = false;
      this.error = 'Fund details could not be read.';
      return;
    }
    this.record = { ...row };
    this.name = row.name;
    this.externalId = row.externalId || '';
    this.loaded = true;
  }
  refresh(): void {
    if (
      this.loading ||
      this.pending ||
      this.confirming ||
      (this.mode === 'edit' && this.dirty && !this.uncertain && !this.notice)
    ) {
      return;
    }
    if (this.mode === 'create') {
      this.back();
      return;
    }
    this.loading = true;
    this.error = '';
    const request =
      this.mode === 'list'
        ? this.service.getFunds()
        : this.service.getFund(
            String(this.record?.id || this.route.snapshot.params.id || this.route.parent?.snapshot.params.id),
          );
    request
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (rows) => {
          this.mode === 'list' ? this.acceptRows(rows) : this.acceptRecord(rows);
          if (this.loaded) {
            this.uncertain = false;
            this.notice = '';
          }
        },
        error: () => (this.error = 'Saved funds could not be loaded. Try again.'),
      });
  }
  back(): void {
    if (!this.pending && !this.confirming) {
      this.router.navigate(['/organization/manage-funds']);
    }
  }
  cancel(): void {
    if (!this.pending && !this.confirming) {
      this.router.navigate(
        this.mode === 'edit' ? ['/organization/manage-funds', this.record.id] : ['/organization/manage-funds'],
      );
    }
  }
  guideStep(next: boolean): void {
    this.wizard.showManageFunds = false;
    if (next) {
      this.wizard.showManageReports = true;
    }
    this.router.navigate([next ? '/system' : '/organization']);
  }
  payload(): any {
    const body: any = {};
    if (this.mode === 'create' || this.name.trim() !== this.record?.name) {
      body.name = this.name.trim();
    }
    if (this.mode === 'create' || this.externalId.trim() !== (this.record?.externalId || '')) {
      body.externalId = this.externalId.trim();
    }
    return body;
  }
  review(template: TemplateRef<any>): void {
    if (!['create', 'edit'].includes(this.mode) || !this.canSave || !this.valid || !this.dirty || this.locked) {
      return;
    }
    const signature = JSON.stringify([this.mode, this.record?.id, this.payload()]);
    this.confirming = true;
    this.error = '';
    this.dialogRef = this.dialog.open(template, {
      width: '620px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel: 'Review fund',
    });
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((accepted) => {
        this.confirming = false;
        if (
          !accepted ||
          !this.canSave ||
          !this.valid ||
          this.locked ||
          signature !== JSON.stringify([this.mode, this.record?.id, this.payload()])
        ) {
          return;
        }
        this.pending = true;
        const request =
          this.mode === 'create'
            ? this.service.createFund(this.payload())
            : this.service.editFund(String(this.record.id), this.payload());
        request
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.pending = false)),
          )
          .subscribe({
            next: (result) => {
              if (result?.commandId && !result?.resourceId) {
                this.notice = 'Submitted for approval. Check the fund directory after the decision.';
                return;
              }
              if (!result?.resourceId) {
                this.uncertain = true;
                this.error = 'The result is unconfirmed. Check saved funds before retrying.';
                return;
              }
              this.notice = 'Request accepted. Open the saved fund to verify its details.';
              this.router.navigate(['/organization/manage-funds', result.resourceId]);
            },
            error: (e) => {
              this.uncertain = ![400, 401, 403, 404, 409, 422].includes(e?.status);
              this.error = this.uncertain
                ? 'The result is unconfirmed. Check saved funds before retrying.'
                : 'The request was rejected. Your draft is retained.';
            },
          });
      });
  }
  closeReview(accepted: boolean): void {
    this.dialogRef?.close(accepted);
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.dialogRef?.close(false);
  }
}

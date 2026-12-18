import { Directive, OnInit, OnDestroy, TemplateRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { OrganizationService } from '../organization.service';
import { AuthenticationService } from 'app/core/authentication/authentication.service';

@Directive()
export abstract class PaymentTypesWorkspaceDirective implements OnInit, OnDestroy {
  mode: 'list' | 'create' | 'edit' = 'list';
  rows: any[] = [];
  record: any;
  name = '';
  description = '';
  position: number | null = 0;
  isCashPayment = false;
  query = '';
  page = 0;
  pageSize = 10;
  loaded = false;
  loading = false;
  pending = false;
  confirming = false;
  uncertain = false;
  notice = '';
  error = '';
  deleting: any;
  private destroyed = new Subject<void>();
  private dialogRef: MatDialogRef<any>;
  constructor(
    protected route: ActivatedRoute,
    protected service: OrganizationService,
    protected router: Router,
    protected dialog: MatDialog,
    protected auth: AuthenticationService,
  ) {}
  get title(): string {
    return this.mode === 'list'
      ? 'Payment types'
      : this.mode === 'create'
      ? 'Create a payment type'
      : 'Edit payment type';
  }
  has(permission: string): boolean {
    const p = this.auth.getCredentials()?.permissions || [];
    return p.includes('ALL_FUNCTIONS') || p.includes(permission);
  }
  get canSave(): boolean {
    return this.has(this.mode === 'create' ? 'CREATE_PAYMENTTYPE' : 'UPDATE_PAYMENTTYPE');
  }
  get locked(): boolean {
    return this.loading || this.pending || this.confirming || this.uncertain || !!this.notice;
  }
  get valid(): boolean {
    return (
      this.loaded &&
      !!this.name.trim() &&
      this.name.trim().length <= 100 &&
      this.description.trim().length <= 500 &&
      typeof this.position === 'number' &&
      Number.isSafeInteger(this.position) &&
      this.position >= 0
    );
  }
  get filtered(): any[] {
    const q = this.query.trim().toLowerCase();
    return this.rows
      .filter((row) =>
        [row.name, row.description, row.codeName].some((v) =>
          String(v ?? '')
            .toLowerCase()
            .includes(q),
        ),
      )
      .sort((a, b) => (a.position ?? 0) - (b.position ?? 0) || a.name.localeCompare(b.name));
  }
  get visibleRows(): any[] {
    return this.filtered.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize);
  }
  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filtered.length / this.pageSize));
  }
  get dirty(): boolean {
    return Object.keys(this.payload()).length > 0;
  }
  filter(): void {
    this.page = 0;
  }
  ngOnInit(): void {
    if (this.mode === 'create') {
      this.loaded = true;
      return;
    }
    this.route.data
      .pipe(takeUntil(this.destroyed))
      .subscribe((data) => this.accept(this.mode === 'list' ? data.paymentTypes : data.paymentType));
  }
  accept(value: any): void {
    if (this.mode === 'list') {
      if (!Array.isArray(value) || value.some((row) => !row?.id || typeof row.name !== 'string')) {
        this.loaded = false;
        this.error = 'Payment types could not be read.';
        return;
      }
      this.rows = value.map((row) => ({ ...row }));
      this.page = Math.min(this.page, this.totalPages - 1);
    } else {
      if (!value?.id || typeof value.name !== 'string') {
        this.loaded = false;
        this.error = 'Payment type details could not be read.';
        return;
      }
      this.record = { ...value };
      this.name = value.name;
      this.description = value.description || '';
      this.position = value.position ?? 0;
      this.isCashPayment = !!value.isCashPayment;
    }
    this.loaded = true;
  }
  payload(): any {
    const fields: any = {
      name: this.name.trim(),
      description: this.description.trim(),
      position: this.position,
      isCashPayment: this.isCashPayment,
    };
    if (this.mode === 'create') {
      return fields;
    }
    const original: any = {
      name: this.record?.name || '',
      description: this.record?.description || '',
      position: this.record?.position ?? 0,
      isCashPayment: !!this.record?.isCashPayment,
    };
    return Object.keys(fields).reduce((body, key) => {
      if (fields[key] !== original[key]) {
        body[key] = fields[key];
      }
      return body;
    }, {} as any);
  }
  back(): void {
    if (!this.pending && !this.confirming) {
      this.router.navigate(['/organization/payment-types']);
    }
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
    this.loaded = false;
    const request =
      this.mode === 'list'
        ? this.service.getPaymentTypes()
        : this.service.getPaymentType(
            String(this.record?.id || this.route.snapshot.params.id || this.route.parent?.snapshot.params.id),
          );
    request
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (value) => {
          this.accept(value);
          if (this.loaded) {
            this.uncertain = false;
            this.notice = '';
          }
        },
        error: () => (this.error = 'Saved payment types could not be loaded. Try again.'),
      });
  }
  review(template: TemplateRef<any>): void {
    if (this.mode === 'list' || !this.canSave || !this.valid || !this.dirty || this.locked) {
      return;
    }
    const signature = JSON.stringify([this.mode, this.record?.id, this.payload()]);
    this.confirming = true;
    this.error = '';
    this.dialogRef = this.dialog.open(template, {
      width: '620px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel: 'Review payment type',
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
            ? this.service.createPaymentType(this.payload())
            : this.service.updatePaymentType(String(this.record.id), this.payload());
        request
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.pending = false)),
          )
          .subscribe({
            next: (result) => {
              if (result?.commandId && !result?.resourceId) {
                this.notice = 'Submitted for approval. Check the directory after the decision.';
                return;
              }
              if (!result?.resourceId) {
                this.fail({ status: 0 });
                return;
              }
              this.notice = 'Request accepted. Reload the directory to verify the saved values.';
              this.router.navigate(['/organization/payment-types']);
            },
            error: (e) => this.fail(e),
          });
      });
  }
  canDelete(row: any): boolean {
    return this.has('DELETE_PAYMENTTYPE') && !row.isSystemDefined;
  }
  confirmDelete(row: any, template: TemplateRef<any>): void {
    if (
      this.mode !== 'list' ||
      !this.loaded ||
      !this.canDelete(row) ||
      this.locked ||
      !this.rows.some((x) => x.id === row.id)
    ) {
      return;
    }
    this.deleting = { ...row };
    this.confirming = true;
    this.error = '';
    const id = String(row.id);
    this.dialogRef = this.dialog.open(template, {
      width: '560px',
      maxWidth: 'calc(100vw - 32px)',
      ariaLabel: 'Delete payment type',
    });
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((accepted) => {
        this.confirming = false;
        const saved = this.rows.find((x) => String(x.id) === id);
        if (!accepted || !saved || !this.canDelete(saved) || this.locked) {
          this.deleting = null;
          return;
        }
        this.pending = true;
        this.service
          .deletePaymentType(id)
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => {
              this.pending = false;
              this.deleting = null;
            }),
          )
          .subscribe({
            next: (result) => {
              if (result?.commandId && !result?.resourceId) {
                this.notice = 'Deletion submitted for approval. Refresh after the decision.';
                return;
              }
              if (!result?.resourceId) {
                this.fail({ status: 0 });
                return;
              }
              this.rows = this.rows.filter((x) => String(x.id) !== id);
              this.page = Math.min(this.page, this.totalPages - 1);
            },
            error: (e) => this.fail(e),
          });
      });
  }
  fail(e: any): void {
    this.uncertain = ![400, 401, 403, 404, 409, 422].includes(e?.status);
    this.error = this.uncertain
      ? 'The result is unconfirmed. Check saved payment types before retrying.'
      : 'The request was rejected. A payment type in use cannot be deleted. Your saved records remain available.';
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

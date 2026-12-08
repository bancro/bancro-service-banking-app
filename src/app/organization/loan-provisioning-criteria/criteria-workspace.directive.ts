import { Directive, OnDestroy, OnInit, TemplateRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { OrganizationService } from '../organization.service';

@Directive()
export abstract class CriteriaWorkspaceDirective implements OnInit, OnDestroy {
  mode: 'list' | 'create' | 'edit' | 'view' = 'list';
  rows: any[] = [];
  record: any;
  definitions: any[] = [];
  products: any[] = [];
  accounts: any[] = [];
  productIds: number[] = [];
  name = '';
  query = '';
  productQuery = '';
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
  definitionDraft: any;
  definitionIndex = -1;
  private original = '';
  private destroyed = new Subject<void>();
  private dialogRef: MatDialogRef<any>;
  constructor(
    protected route: ActivatedRoute,
    protected service: OrganizationService,
    protected router: Router,
    protected dialog: MatDialog,
    protected auth: AuthenticationService,
  ) {}
  has(permission: string): boolean {
    const p = this.auth.getCredentials()?.permissions || [];
    return p.includes('ALL_FUNCTIONS') || p.includes(permission);
  }
  get canSave(): boolean {
    return this.has(this.mode === 'create' ? 'CREATE_PROVISIONCRITERIA' : 'UPDATE_PROVISIONCRITERIA');
  }
  get locked(): boolean {
    return this.loading || this.pending || this.confirming || this.uncertain || !!this.notice;
  }
  get title(): string {
    return this.mode === 'list'
      ? 'Provisioning criteria'
      : this.mode === 'create'
      ? 'Create provisioning criteria'
      : this.mode === 'edit'
      ? 'Edit provisioning criteria'
      : this.name;
  }
  get liabilityAccounts(): any[] {
    return this.accounts.filter((x) => x.type?.value === 'LIABILITY' && !x.disabled);
  }
  get expenseAccounts(): any[] {
    return this.accounts.filter((x) => x.type?.value === 'EXPENSE' && !x.disabled);
  }
  get filteredProducts(): any[] {
    const q = this.productQuery.trim().toLowerCase();
    return this.products.filter((x) => x.name.toLowerCase().includes(q));
  }
  get selectedProducts(): any[] {
    return this.products.filter((x) => this.productIds.includes(x.id));
  }
  get filtered(): any[] {
    const q = this.query.trim().toLowerCase();
    return this.rows
      .filter((x) =>
        [x.criteriaName, x.createdBy, x.criteriaId].some((v) =>
          String(v ?? '')
            .toLowerCase()
            .includes(q),
        ),
      )
      .sort((a, b) => (this.descending ? -1 : 1) * a.criteriaName.localeCompare(b.criteriaName));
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
  toggleProduct(id: number, checked: boolean): void {
    if (this.locked || !this.canSave || !this.products.some((x) => x.id === id)) {
      return;
    }
    this.productIds = checked ? Array.from(new Set([...this.productIds, id])) : this.productIds.filter((x) => x !== id);
  }
  definitionValid(d: any): boolean {
    return (
      !!d &&
      Number.isSafeInteger(d.minAge) &&
      d.minAge >= 0 &&
      Number.isSafeInteger(d.maxAge) &&
      d.maxAge > d.minAge &&
      typeof d.provisioningPercentage === 'number' &&
      Number.isFinite(d.provisioningPercentage) &&
      d.provisioningPercentage >= 0 &&
      this.liabilityAccounts.some((x) => x.id === d.liabilityAccount) &&
      this.expenseAccounts.some((x) => x.id === d.expenseAccount)
    );
  }
  overlaps(rows: any[]): boolean {
    return rows.some((a, i) =>
      rows.some(
        (b, j) =>
          j > i &&
          Number.isFinite(a.minAge) &&
          Number.isFinite(a.maxAge) &&
          Number.isFinite(b.minAge) &&
          Number.isFinite(b.maxAge) &&
          a.minAge <= b.maxAge &&
          b.minAge <= a.maxAge,
      ),
    );
  }
  get definitionDraftValid(): boolean {
    return (
      this.definitionValid(this.definitionDraft) &&
      !this.overlaps(this.definitions.map((x, i) => (i === this.definitionIndex ? this.definitionDraft : x)))
    );
  }
  get valid(): boolean {
    return (
      this.loaded &&
      !!this.name.trim() &&
      this.name.trim().length <= 200 &&
      !!this.productIds.length &&
      this.productIds.every((id) => this.products.some((x) => x.id === id)) &&
      !!this.definitions.length &&
      this.definitions.every((d) => this.definitionValid(d)) &&
      !this.overlaps(this.definitions)
    );
  }
  payload(): any {
    return {
      criteriaName: this.name.trim(),
      locale: 'en',
      loanProducts: [...this.productIds].sort((a, b) => a - b).map((id) => ({ id })),
      definitions: this.definitions.map((d) => ({
        ...(this.mode === 'edit' ? { id: d.id } : {}),
        categoryId: d.categoryId,
        minAge: d.minAge,
        maxAge: d.maxAge,
        provisioningPercentage: d.provisioningPercentage,
        liabilityAccount: d.liabilityAccount,
        expenseAccount: d.expenseAccount,
      })),
    };
  }
  get dirty(): boolean {
    return JSON.stringify(this.payload()) !== this.original;
  }
  ngOnInit(): void {
    this.route.data
      .pipe(takeUntil(this.destroyed))
      .subscribe((data) =>
        this.mode === 'list'
          ? this.acceptRows(data.loanProvisioningCriterias)
          : this.acceptRecord(
              this.mode === 'create'
                ? data.loanProvisioningCriteriaTemplate
                : this.mode === 'edit'
                ? data.loanProvisioningCriteriaAndTemplate
                : data.loanProvisioningCriteria,
            ),
      );
  }
  acceptRows(rows: any): void {
    this.loaded = false;
    if (!Array.isArray(rows) || rows.some((x) => !x?.criteriaId || typeof x.criteriaName !== 'string')) {
      this.error = 'Criteria could not be read. Refresh before continuing.';
      return;
    }
    this.rows = rows.map((x) => ({ ...x }));
    this.page = 0;
    this.loaded = true;
  }
  acceptRecord(data: any): void {
    this.loaded = false;
    const expectedId = Number(this.route.snapshot?.params?.id || this.route.parent?.snapshot?.params?.id);
    if (
      !data ||
      !Array.isArray(data.definitions) ||
      !Array.isArray(data.loanProducts) ||
      (this.mode !== 'create' &&
        (!data.criteriaId ||
          (expectedId && expectedId !== data.criteriaId) ||
          typeof data.criteriaName !== 'string')) ||
      (this.mode !== 'view' && !Array.isArray(data.glAccounts)) ||
      data.definitions.some(
        (d: any) => !d?.categoryId || typeof d.categoryName !== 'string' || (this.mode === 'edit' && !d.id),
      )
    ) {
      this.error = 'Criteria details could not be read. Return to the directory and try again.';
      return;
    }
    this.record = { ...data };
    this.name = data.criteriaName || '';
    this.definitions = data.definitions
      .map((d: any) => ({ ...d }))
      .sort((a: any, b: any) =>
        Number.isFinite(a.minAge) && Number.isFinite(b.minAge) ? a.minAge - b.minAge : a.categoryId - b.categoryId,
      );
    const selected =
      this.mode === 'edit' ? data.selectedLoanProducts || [] : this.mode === 'view' ? data.loanProducts : [];
    this.products = Array.from(new Map([...data.loanProducts, ...selected].map((x: any) => [x.id, { ...x }])).values());
    this.productIds = selected.map((x: any) => x.id);
    this.accounts = data.glAccounts || [];
    this.loaded = true;
    this.original = JSON.stringify(this.payload());
  }
  refresh(): void {
    if (
      this.loading ||
      this.pending ||
      this.confirming ||
      this.mode === 'create' ||
      (this.mode === 'edit' && this.dirty && !this.uncertain && !this.notice)
    ) {
      return;
    }
    this.loading = true;
    this.error = '';
    const request =
      this.mode === 'list'
        ? this.service.getProvisioningCriterias()
        : this.service.getProvisioningCriteria(String(this.record?.criteriaId), this.mode === 'edit');
    request
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (data) => {
          this.mode === 'list' ? this.acceptRows(data) : this.acceptRecord(data);
          if (this.loaded) {
            this.notice = '';
            this.uncertain = false;
          }
        },
        error: () => (this.error = 'Saved criteria could not be loaded. Try again.'),
      });
  }
  back(): void {
    if (!this.pending && !this.confirming) {
      this.router.navigate(['/organization/provisioning-criteria']);
    }
  }
  cancel(): void {
    if (!this.pending && !this.confirming) {
      this.router.navigate(
        this.mode === 'edit'
          ? ['/organization/provisioning-criteria', this.record.criteriaId]
          : ['/organization/provisioning-criteria'],
      );
    }
  }
  accountLabel(id: number, fallback: string): string {
    const a = this.accounts.find((x) => x.id === id);
    return a ? `${a.glCode || ''} ${a.name}`.trim() : fallback || 'Not selected';
  }
  editDefinition(template: TemplateRef<any>, index: number): void {
    if (!['create', 'edit'].includes(this.mode) || !this.canSave || this.locked || !this.definitions[index]) {
      return;
    }
    this.definitionIndex = index;
    this.definitionDraft = { ...this.definitions[index] };
    this.confirming = true;
    this.dialogRef = this.dialog.open(template, {
      width: '720px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel: 'Edit provisioning category',
    });
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((accepted) => {
        this.confirming = false;
        if (accepted && this.canSave && this.definitionDraftValid) {
          this.definitions = this.definitions.map((x, i) => (i === index ? { ...this.definitionDraft } : x));
        }
      });
  }
  review(template: TemplateRef<any>): void {
    const deleting = this.mode === 'view';
    if (
      this.locked ||
      !this.loaded ||
      (deleting ? !this.has('DELETE_PROVISIONCRITERIA') : !this.canSave || !this.valid || !this.dirty)
    ) {
      return;
    }
    const signature = JSON.stringify([this.mode, this.record?.criteriaId, this.payload()]);
    this.confirming = true;
    this.error = '';
    this.dialogRef = this.dialog.open(template, {
      width: '720px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel: deleting ? 'Remove provisioning criteria' : 'Review provisioning criteria',
    });
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((accepted) => {
        this.confirming = false;
        if (
          !accepted ||
          this.locked ||
          signature !== JSON.stringify([this.mode, this.record?.criteriaId, this.payload()]) ||
          (deleting ? !this.has('DELETE_PROVISIONCRITERIA') : !this.canSave || !this.valid)
        ) {
          return;
        }
        this.pending = true;
        const request = deleting
          ? this.service.deleteProvisioningCriteria(String(this.record.criteriaId))
          : this.mode === 'create'
          ? this.service.createProvisioningCriteria(this.payload())
          : this.service.updateProvisioningCriteria(this.record.criteriaId, this.payload());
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
              if (
                !result?.resourceId ||
                (this.mode !== 'create' && Number(result.resourceId) !== this.record.criteriaId)
              ) {
                this.uncertain = true;
                this.error = 'The result is unconfirmed. Check saved criteria before retrying.';
                return;
              }
              this.notice = 'Request accepted. Verify the saved criteria.';
              this.router.navigate(
                deleting
                  ? ['/organization/provisioning-criteria']
                  : ['/organization/provisioning-criteria', result.resourceId],
              );
            },
            error: (e) => {
              this.uncertain = ![400, 401, 403, 404, 409, 422].includes(e?.status);
              this.error = this.uncertain
                ? 'The result is unconfirmed. Check saved criteria before retrying.'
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

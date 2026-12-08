import { Directive, OnDestroy, OnInit, TemplateRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { OrganizationService } from '../organization.service';

@Directive()
export abstract class EntityChecksWorkspaceDirective implements OnInit, OnDestroy {
  mode: 'list' | 'create' = 'list';
  rows: any[] = [];
  template: any;
  entity = '';
  status: number | null = null;
  datatableName = '';
  productId: number | null = null;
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
  selected: any;
  private destroyed = new Subject<void>();
  private dialogRef: MatDialogRef<any>;
  readonly entityLabels: { [key: string]: string } = {
    m_client: 'Client',
    m_loan: 'Loan',
    m_group: 'Group',
    m_savings_account: 'Savings account',
  };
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
  get locked(): boolean {
    return this.loading || this.pending || this.confirming || this.uncertain || !!this.notice;
  }
  get entities(): string[] {
    return (this.template?.entities || []).filter((x: string) => !!this.entityLabels[x]);
  }
  get statuses(): any[] {
    const key: { [name: string]: string } = {
      m_client: 'statusClient',
      m_loan: 'statusLoans',
      m_group: 'statusGroup',
      m_savings_account: 'statusSavings',
    };
    return this.template?.[key[this.entity]] || [];
  }
  get tables(): any[] {
    return (this.template?.datatables || []).filter((x: any) => x.entity === this.entity);
  }
  get hasProducts(): boolean {
    return this.entity === 'm_loan' || this.entity === 'm_savings_account';
  }
  get products(): any[] {
    return this.entity === 'm_loan'
      ? this.template?.loanProductDatas || []
      : this.entity === 'm_savings_account'
      ? this.template?.savingsProductDatas || []
      : [];
  }
  get statusLabel(): string {
    return this.statuses.find((x) => x.code === this.status)?.name || '';
  }
  get productLabel(): string {
    return (
      this.products.find((x) => x.id === this.productId)?.name || (this.hasProducts ? 'All products' : 'Not applicable')
    );
  }
  get valid(): boolean {
    return (
      this.loaded &&
      this.entities.includes(this.entity) &&
      this.statuses.some((x) => x.code === this.status) &&
      this.tables.some((x) => x.dataTableName === this.datatableName) &&
      (this.productId === null || (this.hasProducts && this.products.some((x) => x.id === this.productId)))
    );
  }
  changeEntity(): void {
    this.status = null;
    this.datatableName = '';
    this.productId = null;
    this.error = '';
  }
  payload(): any {
    const body: any = { entity: this.entity, status: this.status, datatableName: this.datatableName };
    if (this.hasProducts && this.productId !== null) {
      body.productId = this.productId;
    }
    return body;
  }
  get filtered(): any[] {
    const q = this.query.trim().toLowerCase();
    return this.rows
      .filter((row) =>
        [this.entityLabels[row.entity], row.productName, row.datatableName, row.status?.value, row.id].some((value) =>
          String(value ?? '')
            .toLowerCase()
            .includes(q),
        ),
      )
      .sort((a, b) => (this.descending ? -1 : 1) * a.datatableName.localeCompare(b.datatableName));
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
    this.route.data
      .pipe(takeUntil(this.destroyed))
      .subscribe((data) =>
        this.mode === 'list' ? this.acceptRows(data.entityDataTableChecks) : this.acceptTemplate(data.dataTableEntity),
      );
  }
  acceptRows(data: any): void {
    this.loaded = false;
    if (
      !Array.isArray(data?.pageItems) ||
      data.pageItems.some((x: any) => !x?.id || !this.entityLabels[x.entity] || typeof x.datatableName !== 'string') ||
      Number(data.totalFilteredRecords) !== data.pageItems.length
    ) {
      this.error = 'The complete check directory could not be read. Refresh before continuing.';
      return;
    }
    this.rows = data.pageItems.map((x: any) => ({ ...x }));
    this.page = 0;
    this.loaded = true;
  }
  acceptTemplate(data: any): void {
    this.loaded = false;
    if (
      !Array.isArray(data?.entities) ||
      !Array.isArray(data?.datatables) ||
      !['statusClient', 'statusLoans', 'statusGroup', 'statusSavings', 'loanProductDatas', 'savingsProductDatas'].every(
        (k) => Array.isArray(data[k]),
      )
    ) {
      this.error = 'Check options could not be read. Return to the directory and try again.';
      return;
    }
    this.template = data;
    this.loaded = true;
  }
  refresh(): void {
    if (this.mode !== 'list' || this.loading || this.pending || this.confirming) {
      return;
    }
    this.loading = true;
    this.error = '';
    this.service
      .getEntityDataTableChecks()
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (data) => {
          this.acceptRows(data);
          if (this.loaded) {
            this.uncertain = false;
            this.notice = '';
          }
        },
        error: () => (this.error = 'Saved checks could not be loaded. Try again.'),
      });
  }
  back(): void {
    if (!this.pending && !this.confirming) {
      this.router.navigate(['/organization/entity-data-table-checks']);
    }
  }
  review(template: TemplateRef<any>, row?: any): void {
    const deleting = this.mode === 'list';
    const permission = deleting ? 'DELETE_ENTITY_DATATABLE_CHECK' : 'CREATE_ENTITY_DATATABLE_CHECK';
    if (
      this.locked ||
      !this.loaded ||
      !this.has(permission) ||
      (deleting ? !this.rows.some((x) => x.id === row?.id && !x.systemDefined) : !this.valid)
    ) {
      return;
    }
    this.selected = row ? { ...row } : null;
    const signature = JSON.stringify(deleting ? this.selected : this.payload());
    this.confirming = true;
    this.error = '';
    this.dialogRef = this.dialog.open(template, {
      width: '620px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel: deleting ? 'Remove data check' : 'Review data check',
    });
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((accepted) => {
        this.confirming = false;
        if (
          !accepted ||
          !this.has(permission) ||
          this.locked ||
          (deleting
            ? !this.rows.some((x) => x.id === this.selected?.id && !x.systemDefined && JSON.stringify(x) === signature)
            : !this.valid || JSON.stringify(this.payload()) !== signature)
        ) {
          return;
        }
        this.pending = true;
        const request = deleting
          ? this.service.deleteEntityDataTableCheck(String(this.selected.id))
          : this.service.createEntityDataTableChecks(this.payload());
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
                this.uncertain = true;
                this.error = 'The result is unconfirmed. Check the saved directory before retrying.';
                return;
              }
              if (deleting && Number(result.resourceId) !== Number(this.selected.id)) {
                this.uncertain = true;
                this.error = 'The response did not identify this check. Refresh the directory.';
                return;
              }
              this.notice = deleting
                ? 'Check removed. Refresh to verify the directory.'
                : 'Check created. Open the directory to verify it.';
              if (!deleting) {
                this.backAfterSave();
              }
            },
            error: (e) => {
              this.uncertain = ![400, 401, 403, 404, 409, 422].includes(e?.status);
              this.error = this.uncertain
                ? 'The result is unconfirmed. Check the saved directory before retrying.'
                : 'The request was rejected. Review your selection and try again.';
            },
          });
      });
  }
  private backAfterSave(): void {
    this.router.navigate(['/organization/entity-data-table-checks']);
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

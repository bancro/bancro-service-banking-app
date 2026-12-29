import { Directive, OnInit, OnDestroy, TemplateRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject, Subscription } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { ConfigurationWizardService } from 'app/configuration-wizard/configuration-wizard.service';
import { SystemService } from '../system.service';
import { appTableData, entitySubTypeData, savingsSubTypeData } from './app-table-data';
import { DataTableField, fieldType, validField, systemFieldNames } from './data-table-fields';
import { ColumnDialogComponent } from './column-dialog/column-dialog.component';

@Directive()
export abstract class DataTableWorkspaceDirective implements OnInit, OnDestroy {
  constructor(
    protected route: ActivatedRoute,
    protected service: SystemService,
    protected router: Router,
    protected dialog: MatDialog,
    protected auth: AuthenticationService,
    public wizard: ConfigurationWizardService,
  ) {}
  get title(): string {
    return this.mode === 'list'
      ? 'Custom data tables'
      : this.mode === 'create'
      ? 'Create data table'
      : this.mode === 'edit'
      ? 'Edit data table'
      : 'Data table details';
  }
  get canSave(): boolean {
    return this.has((this.mode === 'edit' ? 'UPDATE' : 'CREATE') + '_DATATABLE');
  }
  get locked(): boolean {
    return this.loading || this.pending || this.confirming || this.uncertain || !!this.notice;
  }
  get editable(): boolean {
    return ['create', 'edit'].includes(this.mode) && this.canSave && !this.locked;
  }
  get subtypes(): any[] {
    return this.draft.apptableName === 'm_client'
      ? this.entitySubTypeData
      : this.draft.apptableName === 'm_savings_product'
      ? this.savingsSubTypeData
      : [];
  }
  get guided(): boolean {
    return (
      this.wizard.showDatatablesPage ||
      this.wizard.showDatatablesList ||
      this.wizard.showDatatablesForm ||
      this.guideSaved
    );
  }
  get changed(): boolean {
    return this.mode !== 'edit' || this.signature() !== this.original;
  }
  get valid(): boolean {
    return (
      this.canSave &&
      ['create', 'edit'].includes(this.mode) &&
      /^[A-Za-z][A-Za-z0-9 _-]{0,49}$/.test(this.draft.datatableName.trim()) &&
      this.appTableData.some((a) => a.value === this.draft.apptableName) &&
      (!this.draft.entitySubType || this.subtypes.some((s) => s.value === this.draft.entitySubType)) &&
      typeof this.draft.multiRow === 'boolean' &&
      this.fields.length > 0 &&
      this.fields.length <= 100 &&
      (this.mode !== 'edit' ||
        (this.record?.registeredTableName === this.draft.datatableName &&
          this.record?.applicationTableName === this.draft.apptableName &&
          String(this.record?.entitySubType || '') === this.draft.entitySubType)) &&
      this.fields.every((field, i) =>
        validField(
          field,
          this.fields.filter((_, j) => i !== j).map((c) => c.name),
          this.codes,
        ),
      )
    );
  }
  get changeSummary(): string {
    const p = this.payload();
    return this.mode === 'create'
      ? `${this.fields.length} custom fields`
      : `${p.addColumns?.length || 0} added · ${p.changeColumns?.length || 0} renamed · ${
          p.dropColumns?.length || 0
        } removed`;
  }
  get filtered(): any[] {
    const q = this.query.trim().toLowerCase();
    return this.rows.filter((row) =>
      [row.registeredTableName, row.applicationTableName, row.entitySubType, this.entityLabel(row.applicationTableName)]
        .join(' ')
        .toLowerCase()
        .includes(q),
    );
  }
  get visibleRows(): any[] {
    return this.filtered.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize);
  }
  mode: 'list' | 'create' | 'edit' | 'view' = 'list';
  validationDraft = { columnName: '', type: 'NONE', required: false, code: '' };
  validationError = '';
  validationTypes = [
    { value: 'NONE', label: 'No additional validation' },
    { value: 'NUBAN', label: 'NUBAN — 10 digits' },
    { value: 'BVN', label: 'BVN — 11 digits' },
    { value: 'EMAIL', label: 'Email address' },
    { value: 'PHONE', label: 'Nigerian phone number' },
    { value: 'ISO_DATE', label: 'Date — YYYY-MM-DD' },
    { value: 'CODE_TEXT', label: 'Text from a configured code list' },
  ];

  rows: any[] = [];
  record: any;
  codes: any[] = [];
  fields: DataTableField[] = [];
  originalFields: DataTableField[] = [];
  draft = { datatableName: '', apptableName: '', entitySubType: '', multiRow: false };
  appTableData = appTableData;
  entitySubTypeData = entitySubTypeData;
  savingsSubTypeData = savingsSubTypeData;
  query = '';
  page = 0;
  pageSize = 10;
  loading = false;
  pending = false;
  confirming = false;
  uncertain = false;
  error = '';
  notice = '';
  action = 'save';
  removalName = '';
  guideSaved = false;
  private original = '';
  private dialogRef: MatDialogRef<any>;
  private request: Subscription;
  private destroyed = new Subject<void>();
  canConfigureValidation(column: any): boolean {
    return (
      this.has('UPDATE_DATATABLE') &&
      column.columnDisplayType === 'STRING' &&
      !column.isColumnPrimaryKey &&
      !column.columnCode
    );
  }
  configureValidation(column: any, template: TemplateRef<any>): void {
    if (this.locked || !this.canConfigureValidation(column)) { return; }
    this.validationDraft = {
      columnName: column.columnName,
      type: column.validation?.type || 'NONE',
      required: !!column.validation?.required,
      code: column.validation?.code || '',
    };
    this.validationError = '';
    this.confirming = true;
    this.dialogRef = this.dialog.open(template, {
      width: '620px',
      maxWidth: 'calc(100vw - 32px)',
      disableClose: true,
      ariaLabel: 'Configure field validation',
      panelClass: 'bancro-custom-form-dialog',
    });
    this.service
      .getCodes()
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: (codes) => (this.codes = codes || []),
        error: () =>
          (this.validationError = 'Code lists could not be loaded. Other validation types are still available.'),
      });
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe(() => (this.confirming = false));
  }
  saveValidation(): void {
    if (
      this.pending ||
      !this.has('UPDATE_DATATABLE') ||
      !this.validationTypes.some((t) => t.value === this.validationDraft.type)
    ) {
      return;
    }
    const rule = {
      ...this.validationDraft,
      code: this.validationDraft.type === 'CODE_TEXT' ? this.validationDraft.code : '',
    };
    if (rule.type === 'CODE_TEXT' && !this.codes.some((c) => c.name === rule.code)) {
      this.validationError = 'Select an existing code list.';
      return;
    }
    this.pending = true;
    this.validationError = '';
    this.service
      .updateDataTable({ fieldRules: [rule] }, this.record.registeredTableName)
      .pipe(
        takeUntil(this.destroyed),
        finalize(() => (this.pending = false)),
      )
      .subscribe({
        next: () => {
          this.dialogRef.close();
          this.notice =
            'Field validation request submitted. Refresh this table after any required checker approval. Existing stored values were not rewritten.';
        },
        error: (error) => {
          this.validationError =
            error?.error?.errors?.[0]?.defaultUserMessage ||
            'Custom forms / Validation: Unable to save. Check the field length and active code values, then retry.';
        },
      });
  }
  ngOnInit(): void {
    this.route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.request?.unsubscribe();
      this.dialogRef?.close(false);
      this.pending = this.confirming = this.uncertain = this.loading = false;
      this.error = this.notice = '';
      this.page = 0;
      this.rows = Array.isArray(data.dataTables) ? data.dataTables : [];
      this.record = data.dataTable || null;
      this.codes = data.columnCodes || [];
      const v = this.record || {};
      this.draft = {
        datatableName: v.registeredTableName || '',
        apptableName: v.applicationTableName || '',
        entitySubType: v.entitySubType || '',
        multiRow: (v.columnHeaderData || []).some((c: any) => c.columnName === 'id'),
      };
      this.fields = (v.columnHeaderData || [])
        .filter((c: any) => !systemFieldNames.includes(c.columnName.toLowerCase()))
        .map((c: any) => ({
          name: this.friendlyName(c.columnName, c.columnCode),
          type: fieldType(c.columnDisplayType),
          length: c.columnLength ? Number(c.columnLength) : undefined,
          code: c.columnCode || '',
          mandatory: !c.isColumnNullable,
          unique: !!c.isColumnUnique,
          indexed: !!c.isColumnIndexed,
          originalName: c.columnName,
        }));
      this.originalFields = this.fields.map((c) => ({ ...c }));
      this.original = this.signature();
    });
  }
  has(permission: string): boolean {
    const p = this.auth.getCredentials()?.permissions || [];
    return p.includes('ALL_FUNCTIONS') || p.includes(permission);
  }
  applicationChanged(): void {
    this.draft.entitySubType = '';
  }
  entityLabel(value: string): string {
    return this.appTableData.find((a) => a.value === value)?.displayValue || value || '—';
  }
  guideNext(): void {
    if (this.pending || this.confirming) {
      return;
    }
    this.wizard.showDatatablesPage = false;
    this.wizard.showDatatablesList = false;
    if (this.mode === 'list') {
      this.wizard.showDatatablesForm = true;
      this.router.navigate(['/system/data-tables/create']);
    } else {
      this.wizard.showDatatablesForm = false;
      this.wizard.showSystemCodes = true;
      this.router.navigate(['/system']);
    }
  }
  guideBack(): void {
    if (this.pending || this.confirming) {
      return;
    }
    this.wizard.showDatatablesForm = false;
    this.wizard.showDatatablesPage = false;
    if (this.mode === 'list') {
      this.wizard.showDatatablesList = false;
      this.wizard.showDatatables = true;
      this.router.navigate(['/system']);
    } else {
      this.wizard.showDatatablesList = true;
      this.router.navigate(['/system/data-tables']);
    }
  }
  createAnother(): void {
    if (this.mode === 'create' && this.guideSaved && !this.pending) {
      this.notice = '';
      this.guideSaved = false;
      this.draft = { datatableName: '', apptableName: '', entitySubType: '', multiRow: false };
      this.fields = [];
    }
  }
  signature(): string {
    return JSON.stringify({ draft: this.draft, fields: this.fields });
  }
  friendlyName(name: string, code?: string): string {
    const prefix = code ? code + '_cd_' : '';
    return prefix && name.startsWith(prefix) ? name.slice(prefix.length) : name;
  }
  storedName(field: DataTableField): string {
    return field.code && field.originalName?.startsWith(field.code + '_cd_')
      ? field.code + '_cd_' + field.name.trim()
      : field.name.trim();
  }
  fieldPayload(c: DataTableField): any {
    const p: any = { name: c.name.trim(), type: c.type, mandatory: c.mandatory, unique: c.unique, indexed: c.indexed };
    if (c.type === 'String') {
      p.length = Number(c.length);
    }
    if (c.type === 'Dropdown') {
      p.code = c.code;
    }
    return p;
  }
  payload(): any {
    if (this.mode === 'create') {
      const created: any = {
        datatableName: this.draft.datatableName.trim(),
        apptableName: this.draft.apptableName,
        multiRow: this.draft.multiRow,
        columns: this.fields.map((c) => this.fieldPayload(c)),
      };
      if (this.draft.entitySubType) {
        created.entitySubType = this.draft.entitySubType;
      }
      return created;
    }
    const p: any = {};
    const added = this.fields.filter((c) => !c.originalName).map((c) => this.fieldPayload(c));
    const dropped = this.originalFields
      .filter((c) => !this.fields.some((f) => f.originalName === c.originalName))
      .map((c) => ({ name: c.originalName }));
    const changed = this.fields
      .filter((c) => c.originalName && this.storedName(c) !== c.originalName)
      .map((c) => ({ name: c.originalName, newName: this.storedName(c) }));
    if (added.length) {
      p.addColumns = added;
    }
    if (dropped.length) {
      p.dropColumns = dropped;
    }
    if (changed.length) {
      p.changeColumns = changed;
    }
    if (Object.keys(p).length) {
      p.apptableName = this.record.applicationTableName;
      if (this.record.entitySubType) {
        p.entitySubType = this.record.entitySubType;
      }
    }
    return p;
  }
  editField(index?: number): void {
    if (!this.editable || (index === undefined && this.fields.length >= 100)) {
      return;
    }
    const field = index === undefined ? null : this.fields[index];
    if (index !== undefined && !field) {
      return;
    }
    this.confirming = true;
    this.dialogRef = this.dialog.open(ColumnDialogComponent, {
      width: '600px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel: field ? 'Edit field' : 'Add field',
      data: {
        field: field ? { ...field } : null,
        codes: this.codes,
        names: this.fields.filter((c) => c !== field).map((c) => c.name),
      },
    });
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((value) => {
        this.confirming = false;
        if (!value || !this.editable) {
          return;
        }
        if (
          !validField(
            value,
            this.fields.filter((c) => c !== field).map((c) => c.name),
            this.codes,
          )
        ) {
          this.error = 'Check the field name, type and required settings.';
          return;
        }
        if (field) {
          const i = this.fields.indexOf(field);
          if (i < 0) {
            return;
          }
          this.fields[i] = field.originalName
            ? { ...field, name: value.name.trim() }
            : { ...value, originalName: undefined };
        } else {
          this.fields.push({ ...value, originalName: undefined });
        }
        this.error = '';
      });
  }
  removeField(index: number, template: TemplateRef<any>): void {
    if (!this.editable || !this.fields[index]) {
      return;
    }
    const field = this.fields[index];
    this.action = 'remove-field';
    this.removalName = field.name;
    this.confirming = true;
    this.dialogRef = this.dialog.open(template, {
      width: '560px',
      maxWidth: 'calc(100vw - 32px)',
      ariaLabel: 'Remove field',
    });
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((yes) => {
        this.confirming = false;
        if (yes === true && this.editable && this.fields[index] === field) {
          this.fields.splice(index, 1);
        }
      });
  }
  review(template: TemplateRef<any>, action: string = 'save'): void {
    if (this.locked) {
      return;
    }
    if (action === 'save' && (!this.valid || !this.changed)) {
      this.error = 'Complete the table settings and add valid, uniquely named fields.';
      return;
    }
    if (
      action !== 'save' &&
      (action !== 'delete' ||
        this.mode !== 'view' ||
        !this.has('DELETE_DATATABLE') ||
        !this.record?.registeredTableName)
    ) {
      return;
    }
    const signature = this.signature();
    const name = this.record?.registeredTableName;
    this.action = action;
    this.confirming = true;
    this.error = '';
    this.dialogRef = this.dialog.open(template, {
      width: '620px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel: action === 'delete' ? 'Delete data table' : 'Review data table',
    });
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((yes) => {
        this.confirming = false;
        if (
          yes !== true ||
          this.locked ||
          signature !== this.signature() ||
          name !== this.record?.registeredTableName
        ) {
          return;
        }
        if (
          (action === 'save' && (!this.valid || !this.changed)) ||
          (action === 'delete' && !this.has('DELETE_DATATABLE'))
        ) {
          return;
        }
        this.pending = true;
        const request =
          action === 'delete'
            ? this.service.deleteDataTable(name)
            : this.mode === 'edit'
            ? this.service.updateDataTable(this.payload(), name)
            : this.service.createDataTable(this.payload());
        this.request = request
          .pipe(
            timeout(60000),
            takeUntil(this.destroyed),
            finalize(() => (this.pending = false)),
          )
          .subscribe({
            next: (result) => {
              if (!result?.resourceIdentifier && !result?.resourceId) {
                this.notice = 'Request submitted for approval. Review the saved table before making more changes.';
                return;
              }
              if (action === 'delete') {
                this.router.navigate(['/system/data-tables']);
                return;
              }
              if (this.mode === 'create' && this.wizard.showDatatablesForm) {
                this.guideSaved = true;
                this.notice = 'Data table saved. Continue setup or create another table.';
                return;
              }
              this.router.navigate([
                '/system/data-tables',
                this.mode === 'edit' ? name : this.draft.datatableName.trim(),
              ]);
            },
            error: (error) => {
              this.uncertain = ![400, 401, 403, 404, 409, 422].includes(error?.status);
              this.error = this.uncertain
                ? 'The save result is unconfirmed. Check the saved table before retrying.'
                : 'The request was rejected. Check field constraints and existing data. Your draft is retained.';
            },
          });
      });
  }
  closeReview(value: boolean): void {
    this.dialogRef?.close(value);
  }
  filter(): void {
    this.page = 0;
  }
  size(value: any): void {
    if ([10, 25, 50, 100].includes(Number(value))) {
      this.pageSize = Number(value);
      this.page = 0;
    }
  }
  move(delta: number): void {
    const next = this.page + delta;
    if (Number.isInteger(next) && next >= 0 && next * this.pageSize < this.filtered.length) {
      this.page = next;
    }
  }
  refresh(): void {
    if (this.loading || this.pending || this.confirming || !['list', 'view'].includes(this.mode)) {
      return;
    }
    this.loading = true;
    this.error = '';
    this.request = (
      this.mode === 'list' ? this.service.getDataTables() : this.service.getDataTable(this.record?.registeredTableName)
    )
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (data) => {
          if (this.mode === 'list') {
            this.rows = Array.isArray(data) ? data : [];
            this.page = 0;
          } else {
            this.record = data;
          }
          this.uncertain = false;
        },
        error: () => (this.error = 'Could not refresh tables. Try again.'),
      });
  }
  cancel(): void {
    if (!this.pending && !this.confirming) {
      this.router.navigate(['/system/data-tables']);
    }
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.request?.unsubscribe();
    this.dialogRef?.close(false);
  }
}

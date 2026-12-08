import { Directive, OnInit, OnDestroy, TemplateRef } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject, Subscription } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SystemService } from '../system.service';

@Directive()
export abstract class NumberPreferencesDirective implements OnInit, OnDestroy {
  mode: 'list' | 'create' | 'edit' | 'view' = 'list';
  form: UntypedFormGroup;
  rows: any[] = [];
  record: any;
  template: any = {};
  prefixes: any[] = [];
  query = '';
  page = 0;
  pageSize = 10;
  loading = false;
  pending = false;
  confirming = false;
  uncertain = false;
  error = '';
  notice = '';
  private destroyed = new Subject<void>();
  private request: Subscription;
  private formChanges: Subscription;
  private dialogRef: MatDialogRef<any>;
  private original = '';
  constructor(
    protected route: ActivatedRoute,
    protected service: SystemService,
    protected router: Router,
    protected fb: UntypedFormBuilder,
    protected dialog: MatDialog,
    protected auth: AuthenticationService,
  ) {}
  ngOnInit(): void {
    this.route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.request?.unsubscribe();
      this.formChanges?.unsubscribe();
      this.dialogRef?.close(false);
      this.loading = false;
      this.pending = false;
      this.confirming = false;
      this.uncertain = false;
      this.error = '';
      this.notice = '';
      this.rows = Array.isArray(data.accountNumberPreferences) ? data.accountNumberPreferences : [];
      this.record = data.accountNumberPreference || null;
      this.template = data.accountNumberPreferencesTemplate || {};
      const editing = this.mode === 'edit';
      this.form = this.fb.group({
        accountType: [editing ? this.record?.accountType?.id : null, Validators.required],
        prefixType: [editing ? this.record?.prefixType?.id ?? null : null],
        prefixCharacter: [editing ? this.record?.prefixCharacter || '' : '', Validators.maxLength(50)],
      });
      this.setPrefixes();
      this.original = JSON.stringify(this.form.value);
      this.page = 0;
      this.formChanges = this.form
        .get('accountType')
        .valueChanges.pipe(takeUntil(this.destroyed))
        .subscribe(() => {
          this.form.patchValue({ prefixType: null, prefixCharacter: '' }, { emitEvent: false });
          this.setPrefixes();
        });
    });
  }
  has(permission: string): boolean {
    const grants = this.auth.getCredentials()?.permissions || [];
    return grants.includes('ALL_FUNCTIONS') || grants.includes(permission);
  }
  label(value: string): string {
    return String(value || '')
      .toLowerCase()
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }
  get title(): string {
    return this.mode === 'list'
      ? 'Account number preferences'
      : this.mode === 'create'
      ? 'Create number preference'
      : this.mode === 'edit'
      ? 'Edit number preference'
      : 'Number preference';
  }
  get locked(): boolean {
    return this.loading || this.pending || this.confirming || this.uncertain || !!this.notice;
  }
  get canSave(): boolean {
    return this.has((this.mode === 'edit' ? 'UPDATE' : 'CREATE') + '_ACCOUNTNUMBERFORMAT');
  }
  setPrefixes(): void {
    const type = (this.template.accountTypeOptions || []).find((a: any) => a.id === this.form.value.accountType);
    this.prefixes = this.template.prefixTypeOptions?.[type?.code] || [];
  }
  get custom(): boolean {
    return this.form?.value.prefixType === 401;
  }
  get valid(): boolean {
    const v = this.form?.value;
    return (
      !!v &&
      this.form.valid &&
      (this.template.accountTypeOptions || []).some((a: any) => a.id === v.accountType) &&
      (this.mode !== 'edit' || (this.record?.id > 0 && v.accountType === this.record?.accountType?.id)) &&
      (v.prefixType === null || this.prefixes.some((p) => p.id === v.prefixType)) &&
      (!this.custom || (typeof v.prefixCharacter === 'string' && v.prefixCharacter.trim().length > 0))
    );
  }
  get changed(): boolean {
    return this.mode !== 'edit' || JSON.stringify(this.form.value) !== this.original;
  }
  get filtered(): any[] {
    const text = this.query.trim().toLowerCase();
    return this.rows.filter((r) =>
      [r.accountType?.value, r.prefixType?.value, r.prefixCharacter].join(' ').toLowerCase().includes(text),
    );
  }
  get visibleRows(): any[] {
    return this.filtered.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize);
  }
  filter(query: string): void {
    this.query = query;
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
    if (this.pending || this.confirming || this.loading || !['list', 'view'].includes(this.mode)) {
      return;
    }
    const request =
      this.mode === 'list'
        ? this.service.getAccountNumberPreferences()
        : this.service.getAccountNumberPreference(String(this.record?.id));
    this.loading = true;
    this.error = '';
    this.request?.unsubscribe();
    this.request = request
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (value: any) => {
          if (this.mode === 'list') {
            this.rows = Array.isArray(value) ? value : [];
            this.page = 0;
          } else {
            this.record = value;
          }
          this.uncertain = false;
        },
        error: () => {
          this.error = 'Could not refresh number preferences. Try again.';
        },
      });
  }
  submit(): void {
    if (this.locked || !this.canSave || !['create', 'edit'].includes(this.mode)) {
      return;
    }
    this.form.markAllAsTouched();
    this.error = '';
    if (!this.valid || !this.changed) {
      this.error = 'Choose valid account and prefix options, then complete the custom prefix if required.';
      return;
    }
    const v = this.form.value;
    const payload: any = {};
    if (this.mode === 'create') {
      payload.accountType = v.accountType;
    }
    if (v.prefixType !== null || this.mode === 'edit') {
      payload.prefixType = v.prefixType;
    }
    if (this.custom) {
      payload.prefixCharacter = v.prefixCharacter.trim();
    } else if (this.mode === 'edit') {
      payload.prefixCharacter = null;
    }
    this.pending = true;
    const request =
      this.mode === 'edit'
        ? this.service.updateAccountNumberPreference(String(this.record.id), payload)
        : this.service.createAccountNumberPreference(payload);
    this.request = request
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.pending = false)),
      )
      .subscribe({
        next: (result: any) => {
          this.notice = result?.resourceId
            ? 'Preference saved.'
            : 'Request submitted for approval. The saved preference has not changed yet.';
          if (result?.resourceId) {
            this.router.navigate(['/system/account-number-preferences', result.resourceId]);
          }
        },
        error: (error: any) => this.fail(error),
      });
  }
  delete(template: TemplateRef<any>): void {
    if (this.locked || this.mode !== 'view' || !this.record?.id || !this.has('DELETE_ACCOUNTNUMBERFORMAT')) {
      return;
    }
    const id = this.record.id;
    this.confirming = true;
    this.dialogRef = this.dialog.open(template, {
      width: '540px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel: 'Delete number preference',
      autoFocus: 'first-tabbable',
    });
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((confirmed) => {
        this.confirming = false;
        if (confirmed !== true || this.locked || !this.has('DELETE_ACCOUNTNUMBERFORMAT') || id !== this.record?.id) {
          return;
        }
        this.pending = true;
        this.request = this.service
          .deleteAccountNumberPreference(String(id))
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.pending = false)),
          )
          .subscribe({
            next: (result: any) => {
              this.notice = result?.resourceId ? 'Preference removed.' : 'Deletion request submitted for approval.';
              if (result?.resourceId) {
                this.router.navigate(['/system/account-number-preferences']);
              }
            },
            error: (error: any) => this.fail(error),
          });
      });
  }
  private fail(error: any): void {
    this.uncertain = ![400, 401, 403, 404, 409, 422].includes(error?.status);
    this.error = this.uncertain
      ? 'The result is unconfirmed. Review the saved preference before trying again.'
      : 'The request was rejected. Check the selected options, duplicate preferences and your access. Your draft is retained.';
  }
  closeDelete(value: boolean): void {
    this.dialogRef?.close(value);
  }
  cancel(): void {
    if (!this.pending && !this.confirming) {
      this.router.navigate(['/system/account-number-preferences']);
    }
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.request?.unsubscribe();
    this.formChanges?.unsubscribe();
    this.dialogRef?.close(false);
  }
}

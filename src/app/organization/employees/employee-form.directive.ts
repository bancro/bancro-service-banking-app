import { Directive, OnInit, OnDestroy, TemplateRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { OrganizationService } from '../organization.service';
import { ConfigurationWizardService } from '../../configuration-wizard/configuration-wizard.service';
interface EmployeeDraft {
  firstname: string;
  lastname: string;
  mobileNo: string;
  joiningDate: string;
  officeId: number | null;
  isLoanOfficer: boolean;
  isActive: boolean;
}
@Directive()
export abstract class EmployeeFormDirective implements OnInit, OnDestroy {
  mode: 'create' | 'edit' | 'view' = 'create';
  id: number | null = null;
  offices: any[] = [];
  employee: any;
  draft: EmployeeDraft = {
    firstname: '',
    lastname: '',
    mobileNo: '',
    joiningDate: '',
    officeId: null,
    isLoanOfficer: false,
    isActive: true,
  };
  saved: EmployeeDraft = {
    firstname: '',
    lastname: '',
    mobileNo: '',
    joiningDate: '',
    officeId: null,
    isLoanOfficer: false,
    isActive: true,
  };
  loaded = false;
  loading = false;
  pending = false;
  confirming = false;
  uncertain = false;
  notice = '';
  error = '';
  touched = false;
  private destroyed = new Subject<void>();
  private dialogRef: MatDialogRef<any>;
  constructor(
    protected route: ActivatedRoute,
    protected service: OrganizationService,
    protected router: Router,
    protected dialog: MatDialog,
    protected auth: AuthenticationService,
    protected settings: SettingsService,
    public guide: ConfigurationWizardService,
  ) {}
  get title(): string {
    return this.mode === 'create'
      ? 'Create employee'
      : this.mode === 'edit'
      ? 'Edit employee'
      : this.employee?.displayName || `${this.saved.firstname} ${this.saved.lastname}`.trim() || 'Employee details';
  }
  get canSave(): boolean {
    const grants = this.auth.getCredentials()?.permissions || [];
    return (
      grants.includes('ALL_FUNCTIONS') || grants.includes(this.mode === 'create' ? 'CREATE_STAFF' : 'UPDATE_STAFF')
    );
  }
  get locked(): boolean {
    return this.loading || this.pending || this.confirming || this.uncertain || !!this.notice;
  }
  get maxDate(): string {
    return this.isoDate(this.settings.businessDate);
  }
  isoDate(value: any): string {
    if (Array.isArray(value) && value.length === 3) {
      return value.map((v, i) => String(v).padStart(i === 0 ? 4 : 2, '0')).join('-');
    }
    if (value instanceof Date && !isNaN(value.getTime())) {
      return [
        value.getFullYear(),
        String(value.getMonth() + 1).padStart(2, '0'),
        String(value.getDate()).padStart(2, '0'),
      ].join('-');
    }
    return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : '';
  }
  get normalized(): EmployeeDraft {
    return {
      ...this.draft,
      firstname: this.draft.firstname.trim(),
      lastname: this.draft.lastname.trim(),
      mobileNo: this.draft.mobileNo.trim(),
    };
  }
  get dirty(): boolean {
    return JSON.stringify(this.normalized) !== JSON.stringify(this.saved);
  }
  get validDate(): boolean {
    const value = this.draft.joiningDate;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }
    const parsed = new Date(value + 'T00:00:00');
    return this.isoDate(parsed) === value && !!this.maxDate && value <= this.maxDate;
  }
  get valid(): boolean {
    return (
      this.loaded &&
      this.normalized.firstname.length > 0 &&
      this.normalized.firstname.length <= 50 &&
      this.normalized.lastname.length > 0 &&
      this.normalized.lastname.length <= 50 &&
      this.normalized.mobileNo.length <= 50 &&
      this.validDate &&
      this.offices.some((o) => o.id === this.draft.officeId) &&
      typeof this.draft.isLoanOfficer === 'boolean' &&
      typeof this.draft.isActive === 'boolean'
    );
  }
  ngOnInit(): void {
    this.route.data
      .pipe(takeUntil(this.destroyed))
      .subscribe((data) => this.accept(this.mode === 'create' ? data.offices : data.employee));
  }
  accept(data: any): void {
    const offices = this.mode === 'create' ? data : this.mode === 'edit' ? data?.allowedOffices : [];
    if (
      !Array.isArray(offices) ||
      offices.some((o) => !Number.isInteger(o?.id) || o.id < 1 || typeof o.name !== 'string') ||
      new Set(offices.map((o) => o.id)).size !== offices.length ||
      (this.mode !== 'create' &&
        (!Number.isInteger(data?.id) ||
          data.id < 1 ||
          typeof data.firstname !== 'string' ||
          typeof data.lastname !== 'string' ||
          !Number.isInteger(data.officeId)))
    ) {
      this.loaded = false;
      this.error = 'Employee details could not be read. Refresh before editing.';
      return;
    }
    this.offices = offices.map((o) => ({ ...o }));
    if (this.mode !== 'create') {
      const routeId = this.route.snapshot?.params?.id || this.route.parent?.snapshot?.params?.id;
      if (routeId && String(data.id) !== String(routeId)) {
        this.loaded = false;
        this.error = 'The loaded employee does not match this page. Reopen the employee directory.';
        return;
      }
      this.id = data.id;
      this.employee = { ...data };
      this.saved = {
        firstname: data.firstname,
        lastname: data.lastname,
        officeId: data.officeId,
        mobileNo: data.mobileNo || '',
        joiningDate: this.isoDate(data.joiningDate),
        isLoanOfficer: data.isLoanOfficer === true,
        isActive: data.isActive === true,
      };
      this.draft = { ...this.saved };
    }
    this.loaded = true;
  }
  officeLabel(id: number | null): string {
    return this.offices.find((o) => o.id === id)?.name || this.employee?.officeName || 'Not assigned';
  }
  discard(): void {
    if (!this.locked) {
      this.draft = { ...this.saved };
      this.touched = false;
      this.error = '';
    }
  }
  back(): void {
    if (!this.pending && !this.confirming) {
      this.router.navigate(['/organization/employees']);
    }
  }
  edit(): void {
    if (this.canSave && this.id && !this.locked) {
      this.router.navigate(['/organization/employees', this.id, 'edit']);
    }
  }
  continueSetup(): void {
    if (!this.locked && !this.dirty) {
      this.guide.showEmployeeForm = false;
      this.guide.showDefineWorkingDays = true;
      this.router.navigate(['/organization']);
    }
  }
  payload(): any {
    const draft = this.normalized,
      result: any = {};
    for (const key of [
      'firstname',
      'lastname',
      'officeId',
      'mobileNo',
      'joiningDate',
      'isLoanOfficer',
      'isActive',
    ] as const) {
      if (this.mode === 'create' || draft[key] !== this.saved[key]) {
        result[key] = draft[key];
      }
    }
    if ('joiningDate' in result) {
      result.dateFormat = 'yyyy-MM-dd';
      result.locale = this.settings.language.code;
    }
    return result;
  }
  refresh(): void {
    if (this.pending || this.confirming || this.loading || (this.dirty && !this.uncertain && !this.notice)) {
      return;
    }
    if (this.mode === 'create') {
      this.back();
      return;
    }
    this.loading = true;
    this.loaded = false;
    this.error = '';
    this.service
      .getEmployee(String(this.id || this.route.snapshot?.params?.id), this.mode === 'edit')
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (data) => {
          this.accept(data);
          if (this.loaded) {
            this.uncertain = false;
            this.notice = '';
          }
        },
        error: () => (this.error = 'Employee could not be loaded. Try again.'),
      });
  }
  review(template: TemplateRef<any>): void {
    this.touched = true;
    if (this.mode === 'view' || !this.canSave || !this.valid || !this.dirty || this.locked) {
      return;
    }
    const payload = this.payload(),
      id = this.id,
      signature = JSON.stringify({ draft: this.draft, saved: this.saved, offices: this.offices });
    this.confirming = true;
    this.error = '';
    this.dialogRef = this.dialog.open(template, {
      width: '660px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel: 'Review employee details',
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
          this.id !== id ||
          signature !== JSON.stringify({ draft: this.draft, saved: this.saved, offices: this.offices })
        ) {
          return;
        }
        this.pending = true;
        const request =
          this.mode === 'create'
            ? this.service.createEmployee(payload)
            : this.service.updateEmployee(String(id), payload);
        request
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.pending = false)),
          )
          .subscribe({
            next: (result) => {
              if (result?.resourceId) {
                this.guide.showEmployeeForm = false;
                this.router.navigate(['/organization/employees', result.resourceId]);
              } else {
                this.notice = result?.commandId
                  ? 'Submitted for approval. Check the employee directory after the decision.'
                  : 'Request accepted. Check the employee directory to confirm the saved record.';
              }
            },
            error: (e) => {
              this.uncertain = ![400, 401, 403, 404, 409, 422].includes(e?.status);
              this.error = this.uncertain
                ? 'The result is unconfirmed. Check the employee directory before retrying.'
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

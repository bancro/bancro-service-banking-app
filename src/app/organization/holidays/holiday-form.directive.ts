import { Directive, OnInit, OnDestroy, TemplateRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { OrganizationService } from '../organization.service';

interface HolidayDraft {
  name: string;
  description: string;
  fromDate: string;
  toDate: string;
  reschedulingType: number | null;
  repaymentsRescheduledTo: string;
  officeIds: number[];
}
@Directive()
export abstract class HolidayFormDirective implements OnInit, OnDestroy {
  mode: 'create' | 'edit' | 'view' = 'create';
  id: number | null = null;
  holiday: any;
  offices: any[] = [];
  schedulingTypes: any[] = [];
  officeSearch = '';
  draft: HolidayDraft = {
    name: '',
    description: '',
    fromDate: '',
    toDate: '',
    reschedulingType: null,
    repaymentsRescheduledTo: '',
    officeIds: [],
  };
  saved: HolidayDraft = { ...this.draft, officeIds: [] };
  loaded = false;
  loading = false;
  pending = false;
  confirming = false;
  uncertain = false;
  touched = false;
  error = '';
  notice = '';
  action: 'save' | 'activate' | 'delete' = 'save';
  private destroyed = new Subject<void>();
  private dialogRef: MatDialogRef<any>;
  constructor(
    protected route: ActivatedRoute,
    protected service: OrganizationService,
    protected router: Router,
    protected dialog: MatDialog,
    protected auth: AuthenticationService,
    protected settings: SettingsService,
  ) {}
  get title(): string {
    return this.mode === 'create'
      ? 'Create holiday'
      : this.mode === 'edit'
      ? 'Edit holiday'
      : this.holiday?.name || 'Holiday details';
  }
  hasPermission(permission: string): boolean {
    const p = this.auth.getCredentials()?.permissions || [];
    return p.includes('ALL_FUNCTIONS') || p.includes(permission);
  }
  get canSave(): boolean {
    return (
      this.hasPermission(this.mode === 'create' ? 'CREATE_HOLIDAY' : 'UPDATE_HOLIDAY') &&
      this.holiday?.status?.id !== 600
    );
  }
  get canActivate(): boolean {
    return this.mode === 'view' && this.holiday?.status?.id === 100 && this.hasPermission('ACTIVATE_HOLIDAY');
  }
  get canDelete(): boolean {
    return this.mode === 'view' && this.holiday?.status?.id !== 600 && this.hasPermission('DELETE_HOLIDAY');
  }
  get scheduleEditable(): boolean {
    return this.mode === 'create' || this.holiday?.status?.id === 100;
  }
  get locked(): boolean {
    return this.loading || this.pending || this.confirming || this.uncertain || !!this.notice;
  }
  get normalized(): HolidayDraft {
    return {
      ...this.draft,
      name: this.draft.name.trim(),
      description: this.draft.description.trim(),
      officeIds: [...this.draft.officeIds].sort((a, b) => a - b),
    };
  }
  get dirty(): boolean {
    return JSON.stringify(this.normalized) !== JSON.stringify(this.saved);
  }
  isoDate(value: any): string {
    if (Array.isArray(value) && value.length === 3) {
      return value.map((v, i) => String(v).padStart(i === 0 ? 4 : 2, '0')).join('-');
    }
    return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : '';
  }
  validDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }
    const d = new Date(value + 'T00:00:00Z');
    return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
  }
  get validSchedule(): boolean {
    if (!this.scheduleEditable) {
      return true;
    }
    const d = this.draft;
    if (
      !this.validDate(d.fromDate) ||
      !this.validDate(d.toDate) ||
      d.fromDate > d.toDate ||
      !this.schedulingTypes.some((t) => t.id === d.reschedulingType)
    ) {
      return false;
    }
    if (d.reschedulingType === 2) {
      const repayment = d.repaymentsRescheduledTo;
      if (!this.validDate(repayment) || (repayment >= d.fromDate && repayment <= d.toDate)) {
        return false;
      }
      const date = Date.parse(repayment + 'T00:00:00Z');
      return (
        date >= Date.parse(d.fromDate + 'T00:00:00Z') - 30 * 86400000 &&
        date <= Date.parse(d.toDate + 'T00:00:00Z') + 30 * 86400000
      );
    }
    return true;
  }
  get valid(): boolean {
    return (
      this.loaded &&
      !!this.normalized.name &&
      this.normalized.name.length <= 100 &&
      this.normalized.description.length <= 100 &&
      this.validSchedule &&
      (this.mode !== 'create' ||
        (this.draft.officeIds.length > 0 &&
          new Set(this.draft.officeIds).size === this.draft.officeIds.length &&
          this.draft.officeIds.every((id) => this.offices.some((o) => o.id === id))))
    );
  }
  get visibleOffices(): any[] {
    const q = this.officeSearch.trim().toLowerCase();
    return this.offices.filter((o) => (o.name + ' ' + o.id).toLowerCase().includes(q));
  }
  get selectedOfficeNames(): string {
    return this.offices
      .filter((o) => this.draft.officeIds.includes(o.id))
      .map((o) => o.name)
      .join(', ');
  }
  scheduleLabel(id: number | null): string {
    return (
      this.schedulingTypes.find((t) => t.id === id)?.value ||
      (id === 1 ? 'Next repayment date' : id === 2 ? 'Specified date' : 'Not recorded')
    );
  }
  toggleOffice(id: number, selected: boolean): void {
    if (this.locked || !this.canSave || this.mode !== 'create' || !this.offices.some((o) => o.id === id)) {
      return;
    }
    this.draft.officeIds = selected
      ? [...new Set([...this.draft.officeIds, id])]
      : this.draft.officeIds.filter((x) => x !== id);
  }
  ngOnInit(): void {
    this.route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => this.accept(data));
  }
  accept(data: any): void {
    const holiday = this.mode === 'view' ? data?.holidays : data?.holiday;
    const types = this.mode === 'view' ? [] : data?.holidayTemplate;
    const offices = this.mode === 'create' ? data?.offices : [];
    if (
      !Array.isArray(types) ||
      types.some((t) => ![1, 2].includes(t?.id) || typeof t.value !== 'string') ||
      new Set(types.map((t) => t.id)).size !== types.length ||
      !Array.isArray(offices) ||
      offices.some((o) => !Number.isInteger(o?.id) || o.id < 1 || typeof o.name !== 'string') ||
      new Set(offices.map((o) => o.id)).size !== offices.length ||
      (this.mode !== 'create' &&
        (!Number.isInteger(holiday?.id) ||
          holiday.id < 1 ||
          typeof holiday.name !== 'string' ||
          ![100, 300, 600].includes(holiday?.status?.id)))
    ) {
      this.loaded = false;
      this.error = 'Holiday details could not be read. Refresh before editing.';
      return;
    }
    if (this.mode !== 'create') {
      const id = this.route.snapshot?.params?.id || this.route.parent?.snapshot?.params?.id;
      if (id && String(id) !== String(holiday.id)) {
        this.loaded = false;
        this.error = 'The loaded holiday does not match this page.';
        return;
      }
      this.id = holiday.id;
      this.holiday = { ...holiday };
      this.saved = {
        name: holiday.name,
        description: holiday.description || '',
        fromDate: this.isoDate(holiday.fromDate),
        toDate: this.isoDate(holiday.toDate),
        reschedulingType: holiday.reschedulingType,
        repaymentsRescheduledTo: this.isoDate(holiday.repaymentsRescheduledTo),
        officeIds: [],
      };
      this.draft = { ...this.saved, officeIds: [] };
    }
    this.offices = offices.map((o) => ({ ...o }));
    this.schedulingTypes = types.map((t) => ({ ...t }));
    this.loaded = true;
  }
  payload(): any {
    const d = this.normalized,
      p: any = {};
    const keys: (keyof HolidayDraft)[] = ['name', 'description'];
    if (this.scheduleEditable) {
      keys.push('fromDate', 'toDate', 'reschedulingType');
      if (d.reschedulingType === 2) {
        keys.push('repaymentsRescheduledTo');
      }
    }
    for (const key of keys) {
      if (this.mode === 'create' || d[key] !== this.saved[key]) {
        p[key] = d[key];
      }
    }
    if (this.mode === 'create') {
      p.offices = d.officeIds.map((officeId) => ({ officeId }));
    }
    if ('fromDate' in p || 'toDate' in p || 'repaymentsRescheduledTo' in p) {
      p.dateFormat = 'yyyy-MM-dd';
    }
    if ('dateFormat' in p || 'reschedulingType' in p) {
      p.locale = this.settings.language.code;
    }
    return p;
  }
  discard(): void {
    if (!this.locked) {
      this.draft = { ...this.saved, officeIds: [...this.saved.officeIds] };
      this.error = '';
      this.touched = false;
    }
  }
  back(): void {
    if (!this.pending && !this.confirming) {
      this.router.navigate(['/organization/holidays']);
    }
  }
  edit(): void {
    if (this.canSave && !this.locked && this.id) {
      this.router.navigate(['/organization/holidays', this.id, 'edit']);
    }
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
    this.error = '';
    this.service
      .getHoliday(String(this.id))
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (h) => {
          this.accept({ holidays: h, holiday: h, holidayTemplate: this.schedulingTypes });
          if (this.loaded) {
            this.uncertain = false;
            this.notice = '';
          }
        },
        error: () => (this.error = 'Holiday could not be loaded. Try again.'),
      });
  }
  review(template: TemplateRef<any>, action: 'save' | 'activate' | 'delete' = 'save'): void {
    this.touched = true;
    const permitted = () =>
      action === 'save'
        ? this.mode !== 'view' && this.canSave && this.valid && this.dirty
        : action === 'activate'
        ? this.canActivate
        : this.canDelete;
    if (!this.loaded || this.locked || !permitted()) {
      return;
    }
    this.action = action;
    const id = this.id,
      payload = this.payload(),
      signature = () =>
        JSON.stringify({
          draft: this.draft,
          saved: this.saved,
          offices: this.offices,
          types: this.schedulingTypes,
          status: this.holiday?.status,
        });
    const reviewed = signature();
    this.confirming = true;
    this.error = '';
    this.dialogRef = this.dialog.open(template, {
      width: '680px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel:
        action === 'save' ? 'Review holiday details' : action === 'activate' ? 'Activate holiday' : 'Delete holiday',
    });
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((accepted) => {
        this.confirming = false;
        if (!accepted || this.locked || !permitted() || id !== this.id || signature() !== reviewed) {
          return;
        }
        this.pending = true;
        const request =
          action === 'activate'
            ? this.service.activateHoliday(String(id))
            : action === 'delete'
            ? this.service.deleteHoliday(String(id))
            : this.mode === 'create'
            ? this.service.createHoliday(payload)
            : this.service.updateHoliday(id, payload);
        request
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.pending = false)),
          )
          .subscribe({
            next: (result) => {
              if (result?.resourceId) {
                if (action === 'delete') {
                  this.router.navigate(['/organization/holidays']);
                } else if (action === 'activate') {
                  this.pending = false;
                  this.refresh();
                } else {
                  this.router.navigate(['/organization/holidays', result.resourceId]);
                }
              } else {
                this.notice = result?.commandId
                  ? 'Submitted for approval. Refresh after the decision.'
                  : 'Request accepted. Refresh to confirm the saved result.';
              }
            },
            error: (e) => {
              this.uncertain = ![400, 401, 403, 404, 409, 422].includes(e?.status);
              this.error = this.uncertain
                ? 'The result is unconfirmed. Refresh before retrying.'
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

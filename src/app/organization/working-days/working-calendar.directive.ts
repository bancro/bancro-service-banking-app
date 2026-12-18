import { Directive, OnInit, OnDestroy, TemplateRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { OrganizationService } from '../organization.service';
import { ConfigurationWizardService } from '../../configuration-wizard/configuration-wizard.service';
import { SettingsService } from 'app/settings/settings.service';

const codes = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
interface CalendarDraft {
  days: string[];
  reschedule: number;
  extend: boolean;
}
@Directive()
export abstract class WorkingCalendarDirective implements OnInit, OnDestroy {
  weekDays = codes.map((code, index) => ({
    code,
    name: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][index],
  }));
  options: any[] = [];
  savedRecurrence = '';
  saved: CalendarDraft = { days: [], reschedule: 0, extend: false };
  draft: CalendarDraft = { days: [], reschedule: 0, extend: false };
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
    public guide: ConfigurationWizardService,
    protected settings: SettingsService,
  ) {}
  ngOnInit(): void {
    this.route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => this.accept(data.workingDays));
  }
  get canUpdate(): boolean {
    const grants = this.auth.getCredentials()?.permissions || [];
    return grants.includes('ALL_FUNCTIONS') || grants.includes('UPDATE_WORKINGDAYS');
  }
  get locked(): boolean {
    return this.loading || this.pending || this.confirming || this.uncertain || !!this.notice;
  }
  get dirty(): boolean {
    return JSON.stringify(this.draft) !== JSON.stringify(this.saved);
  }
  get valid(): boolean {
    return (
      this.loaded &&
      this.draft.days.length > 0 &&
      new Set(this.draft.days).size === this.draft.days.length &&
      this.draft.days.every((code) => codes.includes(code)) &&
      this.options.some((o) => o.id === this.draft.reschedule) &&
      typeof this.draft.extend === 'boolean'
    );
  }
  daysLabel(days: string[]): string {
    return (
      this.weekDays
        .filter((day) => days.includes(day.code))
        .map((day) => day.name)
        .join(', ') || 'No working days'
    );
  }
  optionLabel(id: number): string {
    return this.options.find((o) => o.id === id)?.value || 'Unknown policy';
  }
  accept(data: any): void {
    // Do not silently reinterpret unsupported recurrence rules when opening the editor.
    const parts = typeof data?.recurrence === 'string' ? data.recurrence.replace(/^RRULE:/, '').split(';') : [];
    const recurrence = new Map<string, string>();
    for (const part of parts) {
      const [key, value, ...extra] = part.split('=');
      if (!key || !value || extra.length || recurrence.has(key)) {
        this.reject();
        return;
      }
      recurrence.set(key, value);
    }
    const rawDays = (recurrence.get('BYDAY') || '').replace(/,$/, '').split(',');
    const options = data?.repaymentRescheduleOptions;
    if (
      recurrence.size !== 3 ||
      recurrence.get('FREQ') !== 'WEEKLY' ||
      recurrence.get('INTERVAL') !== '1' ||
      !rawDays.length ||
      rawDays.some((code) => !codes.includes(code)) ||
      new Set(rawDays).size !== rawDays.length ||
      !Array.isArray(options) ||
      !options.length ||
      options.some((o) => !Number.isInteger(o?.id) || typeof o.value !== 'string') ||
      new Set(options.map((o) => o.id)).size !== options.length ||
      !options.some((o) => o.id === data?.repaymentRescheduleType?.id) ||
      typeof data?.extendTermForDailyRepayments !== 'boolean'
    ) {
      this.reject();
      return;
    }
    this.options = options.map((o) => ({ ...o }));
    this.savedRecurrence = data.recurrence;
    this.saved = {
      days: codes.filter((code) => rawDays.includes(code)),
      reschedule: data.repaymentRescheduleType.id,
      extend: data.extendTermForDailyRepayments,
    };
    this.draft = { ...this.saved, days: [...this.saved.days] };
    this.loaded = true;
  }
  private reject(): void {
    this.loaded = false;
    this.error =
      'The working-day configuration could not be interpreted safely. Refresh or review the saved recurrence before editing.';
  }
  toggle(code: string, checked: boolean): void {
    if (!this.canUpdate || this.locked || !codes.includes(code)) {
      return;
    }
    this.draft.days = codes.filter((day) => (day === code ? checked : this.draft.days.includes(day)));
  }
  discard(): void {
    if (!this.locked) {
      this.draft = { ...this.saved, days: [...this.saved.days] };
      this.error = '';
    }
  }
  back(): void {
    if (!this.pending && !this.confirming) {
      this.router.navigate(['/organization']);
    }
  }
  continueSetup(): void {
    if (!this.locked && !this.dirty) {
      this.guide.showDefineWorkingDays = false;
      this.guide.showDatatables = true;
      this.router.navigate(['/system']);
    }
  }
  payload(): any {
    const result: any = { recurrence: this.savedRecurrence, locale: this.settings.language.code };
    if (JSON.stringify(this.draft.days) !== JSON.stringify(this.saved.days)) {
      result.recurrence = 'FREQ=WEEKLY;INTERVAL=1;BYDAY=' + this.draft.days.join(',');
    }
    if (this.draft.reschedule !== this.saved.reschedule) {
      result.repaymentRescheduleType = this.draft.reschedule;
    }
    if (this.draft.extend !== this.saved.extend) {
      result.extendTermForDailyRepayments = this.draft.extend;
    }
    return result;
  }
  refresh(): void {
    if (this.loading || this.pending || this.confirming || (this.dirty && !this.uncertain && !this.notice)) {
      return;
    }
    this.loading = true;
    this.loaded = false;
    this.error = '';
    this.service
      .getWorkingDays()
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
        error: () => (this.error = 'Working-day configuration could not be loaded. Try again.'),
      });
  }
  review(template: TemplateRef<any>): void {
    if (!this.canUpdate || !this.valid || !this.dirty || this.locked) {
      return;
    }
    const payload = this.payload(),
      snapshot = JSON.stringify({ draft: this.draft, saved: this.saved, options: this.options });
    this.confirming = true;
    this.error = '';
    this.dialogRef = this.dialog.open(template, {
      width: '680px',
      maxWidth: 'calc(100vw - 32px)',
      maxHeight: '90vh',
      ariaLabel: 'Review working-day changes',
    });
    this.dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((accepted) => {
        this.confirming = false;
        if (
          !accepted ||
          !this.canUpdate ||
          !this.valid ||
          this.locked ||
          JSON.stringify({ draft: this.draft, saved: this.saved, options: this.options }) !== snapshot
        ) {
          return;
        }
        this.pending = true;
        this.service
          .updateWorkingDays(payload)
          .pipe(
            timeout(30000),
            takeUntil(this.destroyed),
            finalize(() => (this.pending = false)),
          )
          .subscribe({
            next: (result) =>
              (this.notice =
                result?.commandId && !result?.resourceId
                  ? 'Submitted for approval. Refresh after the decision.'
                  : 'Request accepted. Refresh to verify the saved working-day policy.'),
            error: (e) => {
              this.uncertain = ![400, 401, 403, 404, 409, 422].includes(e?.status);
              this.error = this.uncertain
                ? 'The result is unconfirmed. Refresh the saved policy before retrying.'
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

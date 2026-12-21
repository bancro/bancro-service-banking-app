import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { AbstractControl, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AlertService } from 'app/core/alert/alert.service';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { ConfirmationDialogComponent } from 'app/shared/confirmation-dialog/confirmation-dialog.component';
import { SystemService } from '../../system.service';

@Component({
  selector: 'mifosx-business-date-tab',
  templateUrl: './business-date-tab.component.html',
  styleUrls: ['./business-date-tab.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class BusinessDateTabComponent implements OnInit, OnDestroy {
  readonly configurationName = SettingsService.businessDateConfigName;
  readonly dates = [
    {
      key: 'businessDate',
      label: 'Business date',
      type: SettingsService.businessDateType,
      description: 'The date used for current banking operations.',
    },
    {
      key: 'cobDate',
      label: 'Close-of-business date',
      type: SettingsService.cobDateType,
      description: 'The date used by close-of-business processing.',
    },
  ];
  businessDateForm: UntypedFormGroup;
  confirmedDates: { [key: string]: string } = { businessDate: '', cobDate: '' };
  isBusinessDateEnabled = false;
  editing: string | null = null;
  loading = false;
  pending = false;
  error = '';
  notice = '';
  private destroyed = new Subject<void>();
  constructor(
    private systemService: SystemService,
    private settingsService: SettingsService,
    private formBuilder: UntypedFormBuilder,
    private alertService: AlertService,
    private authenticationService: AuthenticationService,
    private dialog: MatDialog,
  ) {}
  get canUpdate(): boolean {
    const permissions = this.authenticationService.getCredentials()?.permissions || [];
    return permissions.includes('ALL_FUNCTIONS') || permissions.includes('UPDATE_BUSINESS_DATE');
  }
  ngOnInit(): void {
    const validator = (control: AbstractControl) => (this.validDate(control.value) ? null : { date: true });
    this.businessDateForm = this.formBuilder.group({
      businessDate: ['', [Validators.required, validator]],
      cobDate: ['', [Validators.required, validator]],
    });
    this.alertService.alertEvent.pipe(takeUntil(this.destroyed)).subscribe((event) => {
      if (event.type === SettingsService.businessDateType + ' Set Config') {
        this.refresh();
      }
    });
    this.refresh();
  }
  private validDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '') || value < '2000-01-01' || value > '2100-01-01') {
      return false;
    }
    const date = new Date(value + 'T00:00:00Z');
    return !isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }
  private dateInput(value: any): string {
    const text = Array.isArray(value)
      ? value.map((part, index) => (index ? String(part).padStart(2, '0') : String(part))).join('-')
      : String(value || '').slice(0, 10);
    return this.validDate(text) ? text : '';
  }
  refresh(): void {
    if (this.pending) {
      return;
    }
    this.loading = true;
    this.error = '';
    this.editing = null;
    this.systemService
      .getConfigurationByName(this.configurationName)
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: (config) => {
          this.isBusinessDateEnabled = !!config.enabled;
          if (this.isBusinessDateEnabled) {
            this.loadDates();
          } else {
            this.loading = false;
            this.confirmedDates = { businessDate: '', cobDate: '' };
            this.businessDateForm.reset(this.confirmedDates);
          }
        },
        error: () => {
          this.loading = false;
          this.error = 'Business date settings could not be loaded. Refresh to try again.';
        },
      });
  }
  private loadDates(): void {
    this.systemService
      .getBusinessDates()
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: (data: any[]) => {
          for (const date of this.dates) {
            this.confirmedDates[date.key] = this.dateInput(data.find((row) => row.type === date.type)?.date);
          }
          this.businessDateForm.reset(this.confirmedDates);
          this.loading = false;
          if (this.confirmedDates.businessDate) {
            this.settingsService.setBusinessDate(this.confirmedDates.businessDate);
          }
          if (this.dates.some((date) => !this.confirmedDates[date.key])) {
            this.notice =
              'Processing dates have not been initialised. An authorised administrator can set the opening business date. Automatic COB adjustment, when enabled, sets COB to the preceding day.';
          }
        },
        error: () => {
          this.loading = false;
          this.error = 'Processing dates could not be loaded. Refresh before editing.';
        },
      });
  }
  edit(key: string): void {
    if (
      !this.canUpdate ||
      this.pending ||
      this.loading ||
      this.error ||
      !this.isBusinessDateEnabled ||
      !this.dates.some((date) => date.key === key)
    ) {
      return;
    }
    this.businessDateForm.reset(this.confirmedDates);
    this.editing = key;
    this.notice = '';
  }
  cancel(): void {
    if (this.pending) {
      return;
    }
    this.editing = null;
    this.error = '';
    this.businessDateForm.reset(this.confirmedDates);
  }
  submit(): void {
    if (!this.canUpdate || this.pending || this.loading || !this.editing || !this.isBusinessDateEnabled) {
      return;
    }
    const date = this.dates.find((item) => item.key === this.editing);
    const control = this.businessDateForm.get(date.key);
    control.markAsTouched();
    if (control.invalid || control.value === this.confirmedDates[date.key]) {
      return;
    }
    const payload = { type: date.type, date: control.value, dateFormat: 'yyyy-MM-dd', locale: 'en' };
    this.pending = true;
    this.error = '';
    this.dialog
      .open(ConfirmationDialogComponent, {
        width: '560px',
        maxWidth: '95vw',
        data: {
          heading: (this.confirmedDates[date.key] ? 'Change ' : 'Set ') + date.label.toLowerCase(),
          dialogContext:
            (this.confirmedDates[date.key]
              ? 'Change ' + date.label.toLowerCase() + ' from ' + this.confirmedDates[date.key] + ' to '
              : 'Set the initial ' + date.label.toLowerCase() + ' to ') +
            payload.date +
            (date.key === 'businessDate'
              ? '. If automatic COB adjustment is enabled, COB is set to the preceding day.'
              : ''),
          type: 'warning',
        },
      })
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((response) => {
        if (!response?.confirm) {
          this.pending = false;
          return;
        }
        this.systemService
          .updateBusinessDate(payload)
          .pipe(takeUntil(this.destroyed))
          .subscribe({
            next: (result) => {
              this.pending = false;
              this.editing = null;
              this.notice = result?.changes?.[date.type]
                ? 'Update accepted. The dates below are reloaded from the server.'
                : 'Request submitted. Check approval status and the confirmed dates below.';
              this.refresh();
              this.alertService.alert({
                type: SettingsService.businessDateType + ' Set',
                message: 'Refresh confirmed processing dates',
              });
            },
            error: () => {
              this.pending = false;
              this.error =
                'The date update could not be confirmed. Your entered date has been kept; refresh to check the saved date before retrying.';
            },
          });
      });
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }
}

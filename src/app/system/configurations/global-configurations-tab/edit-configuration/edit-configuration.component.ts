import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators, AbstractControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SystemService } from '../../../system.service';

@Component({
  selector: 'mifosx-edit-configuration',
  templateUrl: './edit-configuration.component.html',
  styleUrls: ['./edit-configuration.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditConfigurationComponent implements OnInit, OnDestroy {
  configurationForm: UntypedFormGroup;
  configuration: any;
  saving = false;
  error = '';
  private destroy$ = new Subject<void>();

  constructor(
    private formBuilder: UntypedFormBuilder,
    private systemService: SystemService,
    private route: ActivatedRoute,
    private router: Router,
    private authenticationService: AuthenticationService,
  ) {
    this.route.data
      .pipe(takeUntil(this.destroy$))
      .subscribe((data: { configuration: any }) => (this.configuration = data.configuration));
  }
  get canUpdate(): boolean {
    const permissions = this.authenticationService.getCredentials()?.permissions || [];
    return permissions.includes('ALL_FUNCTIONS') || permissions.includes('UPDATE_CONFIGURATION');
  }
  ngOnInit() {
    this.configurationForm = this.formBuilder.group({
      value: [
        this.configuration.value,
        [
          (control: AbstractControl) =>
            control.value == null ||
            control.value === '' ||
            (Number.isSafeInteger(Number(control.value)) &&
              Number(control.value) >= 0 &&
              Number(control.value) <= 2147483647)
              ? null
              : { wholeNumber: true },
        ],
      ],
      stringValue: [this.configuration.stringValue || '', [Validators.maxLength(100)]],
      dateValue: [this.toDateInput(this.configuration.dateValue), [Validators.pattern(/^\d{4}-\d{2}-\d{2}$/)]],
    });
  }
  private toDateInput(value: any): string {
    if (!value) {
      return '';
    }
    if (Array.isArray(value)) {
      return value.map((part, index) => (index ? String(part).padStart(2, '0') : String(part))).join('-');
    }
    return String(value).slice(0, 10);
  }
  submit() {
    if (!this.canUpdate || this.saving) {
      return;
    }
    this.configurationForm.markAllAsTouched();
    if (this.configurationForm.invalid || this.configurationForm.pristine) {
      return;
    }
    const payload: any = {};
    for (const name of ['value', 'stringValue', 'dateValue']) {
      const control = this.configurationForm.get(name);
      if (!control.dirty) {
        continue;
      }
      if (name === 'dateValue' && !control.value) {
        this.error = 'Enter a date. This setting does not support clearing its date value.';
        return;
      }
      payload[name] =
        name === 'value'
          ? control.value === null || control.value === ''
            ? null
            : Number(control.value)
          : control.value;
    }
    if (payload.dateValue) {
      payload.locale = 'en';
      payload.dateFormat = 'yyyy-MM-dd';
    }
    this.saving = true;
    this.error = '';
    this.systemService
      .updateConfiguration(this.configuration.id, payload)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.saving = false;
          this.router.navigate(['../../'], { relativeTo: this.route });
        },
        error: () => {
          this.saving = false;
          this.error = 'The configuration could not be saved. Your entered values have been kept.';
        },
      });
  }
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

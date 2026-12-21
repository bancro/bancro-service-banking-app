import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AbstractControl, UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { Subject, Subscription } from 'rxjs';
import { takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SystemService } from 'app/system/system.service';
import { readSmtpConfiguration } from '../smtp-configuration';
@Component({
  selector: 'mifosx-edit-email',
  templateUrl: './edit-email.component.html',
  styleUrls: ['./edit-email.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditEmailComponent implements OnInit, OnDestroy {
  emailConfigurationForm: UntypedFormGroup;
  loading = true;
  loaded = false;
  saving = false;
  error = '';
  loadError = '';
  hasStoredPassword = false;
  passwordVisible = false;
  private request: Subscription;
  private destroy$ = new Subject<void>();
  constructor(
    private formBuilder: UntypedFormBuilder,
    private systemService: SystemService,
    private route: ActivatedRoute,
    private router: Router,
    private authentication: AuthenticationService,
  ) {}
  get canUpdate(): boolean {
    const permissions = this.authentication.getCredentials()?.permissions || [];
    return permissions.includes('ALL_FUNCTIONS') || permissions.includes('UPDATE_EXTERNALSERVICES');
  }
  ngOnInit() {
    this.load();
  }
  load() {
    this.request?.unsubscribe();
    this.loading = true;
    this.loaded = false;
    this.loadError = '';
    this.request = this.systemService
      .getExternalConfiguration('SMTP')
      .pipe(timeout(15000))
      .subscribe({
        next: (rows) => {
          try {
            const configuration = readSmtpConfiguration(rows);
            this.hasStoredPassword = configuration.hasStoredPassword;
            this.passwordVisible = false;
            const requiredText = (control: AbstractControl) =>
              String(control.value || '').trim() ? null : { required: true };
            this.emailConfigurationForm = this.formBuilder.group({
              username: [configuration.username, [requiredText]],
              host: [configuration.host, [requiredText, Validators.pattern(/^[a-zA-Z0-9][a-zA-Z0-9.-]*$/)]],
              port: [
                configuration.port,
                [Validators.required, Validators.min(1), Validators.max(65535), Validators.pattern(/^\d+$/)],
              ],
              useTLS: [configuration.useTLS],
              fromEmail: [configuration.fromEmail, [Validators.required, Validators.email]],
              fromName: [configuration.fromName, [requiredText]],
              password: [
                '',
                [
                  (control: AbstractControl) =>
                    control.value === 'XXXX'
                      ? { maskedSecret: true }
                      : !this.hasStoredPassword && !control.value
                      ? { required: true }
                      : null,
                ],
              ],
            });
            this.loaded = true;
          } catch {
            this.loadError = 'Email settings could not be read. Reload and try again.';
          }
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.loadError = 'Email settings are unavailable. Check your access or connection, then try again.';
        },
      });
  }
  invalid(name: string): boolean {
    const control = this.emailConfigurationForm?.get(name);
    return !!control && control.touched && control.invalid;
  }
  submit() {
    if (!this.loaded || this.saving || !this.canUpdate) {
      return;
    }
    this.emailConfigurationForm.markAllAsTouched();
    if (this.emailConfigurationForm.invalid || this.emailConfigurationForm.pristine) {
      return;
    }
    const payload: any = {};
    for (const name of ['username', 'host', 'port', 'useTLS', 'fromEmail', 'fromName', 'password']) {
      const control = this.emailConfigurationForm.get(name);
      if (!control.dirty || (name === 'password' && !control.value)) {
        continue;
      }
      payload[name] = name === 'password' || name === 'useTLS' ? control.value : String(control.value).trim();
    }
    if (!Object.keys(payload).length) {
      return;
    }
    this.saving = true;
    this.error = '';
    this.passwordVisible = false;
    this.systemService
      .updateExternalConfiguration('SMTP', payload)
      .pipe(timeout(15000), takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.saving = false;
          this.router.navigate(['../'], { relativeTo: this.route });
        },
        error: () => {
          this.saving = false;
          this.error =
            'The save could not be confirmed. Your entries have been kept. Check the saved settings before retrying.';
        },
      });
  }
  ngOnDestroy() {
    this.request?.unsubscribe();
    this.destroy$.next();
    this.destroy$.complete();
  }
}

import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { HttpClient, HttpContext } from '@angular/common/http';
import { Subject } from 'rxjs';
import { takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { BANCRO_INLINE_ERRORS } from 'app/core/http/inline-error-context';
@Component({
  selector: 'mifosx-app-configuration',
  templateUrl: './app-configuration.component.html',
  styleUrls: ['./app-configuration.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AppConfigurationComponent implements OnInit, OnDestroy {
  profile: any;
  saved: any;
  version = 0;
  loading = false;
  saving = false;
  conflict = false;
  error = '';
  notice = '';
  private destroyed = new Subject<void>();
  private readonly endpoint = '/bancro/self-service/configuration';
  private options = { context: new HttpContext().set(BANCRO_INLINE_ERRORS, true) };
  constructor(
    private http: HttpClient,
    private auth: AuthenticationService,
  ) {}
  allowed(permission: string): boolean {
    const permissions = this.auth.getCredentials()?.permissions || [];
    return (
      permissions.includes('ALL_FUNCTIONS') ||
      permissions.includes(permission) ||
      (permission.startsWith('READ_') && permissions.includes('ALL_FUNCTIONS_READ'))
    );
  }
  get dirty(): boolean {
    return JSON.stringify(this.profile) !== JSON.stringify(this.saved);
  }
  ngOnInit() {
    this.load();
  }
  load() {
    if (this.loading || this.saving || !this.allowed('READ_CONFIGURATION')) {
      return;
    }
    this.loading = true;
    this.error = '';
    this.notice = '';
    this.http
      .get<any>(this.endpoint, this.options)
      .pipe(timeout(30000), takeUntil(this.destroyed))
      .subscribe({
        next: (result) => {
          this.accept(result);
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.error = 'Configuration could not be loaded. Please retry.';
        },
      });
  }
  cancel() {
    if (this.saving || this.loading) {
      return;
    }
    this.profile = { ...this.saved };
    this.notice = '';
  }
  save(valid: boolean) {
    if (
      !valid ||
      !this.dirty ||
      this.conflict ||
      this.loading ||
      this.saving ||
      !this.allowed('UPDATE_CONFIGURATION')
    ) {
      return;
    }
    this.saving = true;
    this.error = '';
    this.notice = '';
    this.http
      .put<any>(this.endpoint, { version: this.version, profile: { ...this.profile } }, this.options)
      .pipe(timeout(30000), takeUntil(this.destroyed))
      .subscribe({
        next: (result) => {
          this.accept(result);
          this.saving = false;
          this.notice = 'Customer-app profile saved.';
        },
        error: (failure) => {
          this.saving = false;
          this.conflict = failure.status === 409 || failure.status === 0 || failure.name === 'TimeoutError';
          this.error = this.conflict
            ? 'The saved revision may have changed. Your draft is retained. Reload saved settings before trying again.'
            : 'The profile could not be saved. Check the fields and retry. Your draft is retained.';
        },
      });
  }
  private accept(result: any) {
    this.version = result.version;
    this.saved = { ...result.profile };
    this.profile = { ...result.profile };
    this.conflict = false;
  }
  ngOnDestroy() {
    this.destroyed.next();
    this.destroyed.complete();
  }
}

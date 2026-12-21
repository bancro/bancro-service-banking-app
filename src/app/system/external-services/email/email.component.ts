import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { Subscription } from 'rxjs';
import { timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SystemService } from 'app/system/system.service';
import { readSmtpConfiguration, SmtpConfiguration } from './smtp-configuration';
@Component({
  selector: 'mifosx-email',
  templateUrl: './email.component.html',
  styleUrls: ['./email.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EmailComponent implements OnInit, OnDestroy {
  configuration: SmtpConfiguration;
  loading = true;
  error = '';
  private request: Subscription;
  constructor(
    private service: SystemService,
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
    this.error = '';
    this.configuration = null;
    this.request = this.service
      .getExternalConfiguration('SMTP')
      .pipe(timeout(15000))
      .subscribe({
        next: (rows) => {
          try {
            this.configuration = readSmtpConfiguration(rows);
          } catch {
            this.error = 'Email settings could not be read. Reload the configuration and try again.';
          }
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.error = 'Email settings are unavailable. Check your access or connection, then try again.';
        },
      });
  }
  ngOnDestroy() {
    this.request?.unsubscribe();
  }
}

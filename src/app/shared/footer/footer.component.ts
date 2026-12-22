/** Angular Imports */
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Alert } from 'app/core/alert/alert.model';
import { AlertService } from 'app/core/alert/alert.service';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { Dates } from 'app/core/utils/dates';
import { SettingsService } from 'app/settings/settings.service';
import { SystemService } from 'app/system/system.service';
import { VersionService } from 'app/system/version.service';

/** Environment Configuration */
import { environment } from 'environments/environment';
import { Subscription, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

/**
 *  Footer component.
 */
@Component({
  selector: 'mifosx-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FooterComponent implements OnInit, OnDestroy {
  /** Mifos X version. */
  versions: any = {
    mifos: environment.version,
    fineract: {
      version: '',
      hash: '',
    },
  };
  /** Mifos X hash */
  hash: string = environment.hash;
  server = '';
  /** Business Date */
  businessDate: Date = null;

  isBusinessDateEnabled = false;
  isBusinessDateDefined = false;
  businessDateNeedsSetup = false;
  /** Subscription to alerts. */
  alert$: Subscription;
  timer: any;
  private destroyed = new Subject<void>();

  displayBackEndInfo: boolean = environment.displayBackEndInfo;

  constructor(
    private systemService: SystemService,
    private settingsService: SettingsService,
    private authenticationService: AuthenticationService,
    private alertService: AlertService,
    private dateUtils: Dates,
    private versionService: VersionService,
  ) {}

  ngOnInit() {
    this.alert$ = this.alertService.alertEvent.pipe(takeUntil(this.destroyed)).subscribe((alertEvent: Alert) => {
      const alertType = alertEvent.type;
      if (alertType === SettingsService.businessDateType + ' Set Config') {
        this.isBusinessDateEnabled = alertEvent.message === 'enabled' ? true : false;
        this.isBusinessDateDefined = false;
        if (this.isBusinessDateEnabled) {
          this.setBusinessDate();
        }
      } else if (alertType === SettingsService.businessDateType + ' Set') {
        if (this.isBusinessDateEnabled) {
          this.setBusinessDate();
        }
      } else if (alertType === 'Authentication Start') {
        this.timer = setTimeout(() => {
          this.getConfigurations();
        }, 60000);
      }
    });
    this.getConfigurations();
    this.server = this.settingsService.server;
    this.versionService
      .getBackendInfo()
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: (data: any) => {
          const version = data?.git?.build?.version;
          const parts = typeof version === 'string' ? version.split('-') : [];
          this.versions.fineract.version = parts[0] || '';
          this.versions.fineract.hash = parts.slice(1).join('-');
        },
        error: () => {
          this.versions.fineract = { version: '', hash: '' };
        },
      });
  }

  ngOnDestroy() {
    clearTimeout(this.timer);
    this.destroyed.next();
    this.destroyed.complete();
  }

  /**
   * Get the Configuration for Business Date
   */
  getConfigurations(): void {
    clearTimeout(this.timer);
    if (this.authenticationService.isAuthenticated() && this.canRead('CONFIGURATION')) {
      this.systemService
        .getConfigurationByName(SettingsService.businessDateConfigName)
        .pipe(takeUntil(this.destroyed))
        .subscribe((configurationData: any) => {
          this.isBusinessDateEnabled = configurationData.enabled;
          this.settingsService.setBusinessDateConfig(configurationData.enabled);
          if (this.isBusinessDateEnabled) {
            this.setBusinessDate();
            this.timer = setTimeout(() => {
              this.getConfigurations();
            }, 60000);
          }
        });
    } else {
      clearTimeout(this.timer);
    }
  }

  /**
   * Get the Business Date data
   */
  setBusinessDate(): void {
    if (!this.canRead('BUSINESS_DATE')) {
      this.isBusinessDateDefined = false;
      return;
    }
    this.systemService
      .getBusinessDates()
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: (rows: any[]) => {
          const data = rows.find((row) => row.type === SettingsService.businessDateType);
          this.businessDateNeedsSetup = !data?.date;
          this.isBusinessDateDefined = false;
          this.businessDate = null;
          if (!data?.date) {
            return;
          }
          this.businessDate = Array.isArray(data.date)
            ? new Date(data.date[0], data.date[1] - 1, data.date[2])
            : new Date(data.date);
          this.settingsService.setBusinessDate(
            this.dateUtils.formatDate(this.businessDate, SettingsService.businessDateFormat),
          );
          this.isBusinessDateDefined = true;
        },
        error: () => {
          this.isBusinessDateDefined = false;
          this.businessDate = null;
        },
      });
  }

  private canRead(resource: string): boolean {
    const permissions = this.authenticationService.getCredentials()?.permissions || [];
    return ['ALL_FUNCTIONS', 'ALL_FUNCTIONS_READ', 'READ_' + resource].some((permission) =>
      permissions.includes(permission),
    );
  }
}

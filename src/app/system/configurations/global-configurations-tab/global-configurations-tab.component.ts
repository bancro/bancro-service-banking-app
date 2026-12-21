/** Angular Imports */
import {
  Component,
  OnInit,
  TemplateRef,
  ElementRef,
  ViewChild,
  AfterViewInit,
  ChangeDetectionStrategy,
} from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { MatDialog } from '@angular/material/dialog';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { ConfirmationDialogComponent } from 'app/shared/confirmation-dialog/confirmation-dialog.component';
import { AlertService } from 'app/core/alert/alert.service';
import { SettingsService } from 'app/settings/settings.service';
import { ActivatedRoute, Router } from '@angular/router';

/** Custom Services */
import { SystemService } from '../../system.service';
import { PopoverService } from '../../../configuration-wizard/popover/popover.service';
import { ConfigurationWizardService } from '../../../configuration-wizard/configuration-wizard.service';

@Component({
  selector: 'mifosx-global-configurations-tab',
  templateUrl: './global-configurations-tab.component.html',
  styleUrls: ['./global-configurations-tab.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class GlobalConfigurationsTabComponent implements OnInit, AfterViewInit {
  /** Configuration data. */
  configurationData: any;
  /** Columns to be displayed in configurations table. */
  displayedColumns: string[] = ['name', 'enabled', 'value', 'stringValue', 'dateValue', 'edit'];
  /** Data source for configurations table. */
  dataSource = new MatTableDataSource<any>([]);
  loading = false;
  pendingId: number | null = null;
  error = '';
  notice = '';
  search = '';

  get canUpdate(): boolean {
    const permissions = this.authenticationService.getCredentials()?.permissions || [];
    return permissions.includes('ALL_FUNCTIONS') || permissions.includes('UPDATE_CONFIGURATION');
  }

  /** Paginator for configurations table. */
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  /** Sorter for configurations table. */
  @ViewChild(MatSort, { static: true }) sort: MatSort;

  /* Reference of filter */
  @ViewChild('filter') filter: ElementRef<any>;
  /* Template for popover on filter */
  @ViewChild('templateFilter') templateFilter: TemplateRef<any>;
  /* Reference of configurations table */
  @ViewChild('configurationsTable') configurationsTable: ElementRef<any>;
  /* Template for popover on configurations table */
  @ViewChild('templateConfigurationsTable') templateConfigurationsTable: TemplateRef<any>;

  /**
   * Retrieves the configurations data from `resolve`.
   * @param {ActivatedRoute} route Activated Route.
   * @param {SystemService} systemService System Service.
   * @param {Router} router Router for navigation.
   * @param {ConfigurationWizardService} configurationWizardService ConfigurationWizard Service.
   * @param {PopoverService} popoverService PopoverService.
   */
  constructor(
    private route: ActivatedRoute,
    private alertService: AlertService,
    private systemService: SystemService,
    private router: Router,
    private configurationWizardService: ConfigurationWizardService,
    private popoverService: PopoverService,
    private dialog: MatDialog,
    private authenticationService: AuthenticationService,
  ) {
    this.route.data.subscribe((data: { configurations: any }) => {
      this.configurationData = data.configurations;
    });
  }

  /**
   * Sets the configurations table.
   */
  ngOnInit() {
    this.setConfigurationData();
  }

  /**
   * Initializes the data source, paginator and sorter for configurations table.
   */
  setConfigurationData(): void {
    this.loading = true;
    this.error = '';
    this.systemService.getConfigurations().subscribe({
      next: (data: any) => {
        this.configurationData = data.globalConfiguration || [];
        this.dataSource.data = this.configurationData;
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.dataSource.filter = this.search.trim().toLowerCase();
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = 'Configurations could not be loaded. Refresh to try again.';
      },
    });
  }

  /**
   * Filters data in configurations table based on passed value.
   * @param {string} filterValue Value to filter data.
   */
  applyFilter(filterValue: string) {
    this.search = filterValue;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    this.paginator?.firstPage();
  }

  /**
   * Enables/Disables respective configuration
   */
  toggleStatus(configuration: any) {
    if (!this.canUpdate || this.pendingId !== null || this.loading || this.error) {
      return;
    }
    const enabled = !configuration.enabled;
    this.pendingId = configuration.id;
    this.notice = '';
    this.dialog
      .open(ConfirmationDialogComponent, {
        width: '560px',
        maxWidth: '95vw',
        data: {
          heading: enabled ? 'Enable configuration' : 'Disable configuration',
          dialogContext: (enabled ? 'Enable ' : 'Disable ') + configuration.name,
          type: 'warning',
        },
      })
      .afterClosed()
      .subscribe((response) => {
        if (!response?.confirm) {
          this.pendingId = null;
          return;
        }
        this.systemService.updateConfiguration(configuration.id, { enabled }).subscribe({
          next: (result: any) => {
            this.pendingId = null;
            if (typeof result.changes?.enabled === 'boolean') {
              configuration.enabled = result.changes.enabled;
              this.notice = configuration.name + ' is now ' + (configuration.enabled ? 'enabled.' : 'disabled.');
              if (configuration.name === SettingsService.businessDateConfigName) {
                this.alertService.alert({
                  type: SettingsService.businessDateType + ' Set Config',
                  message: configuration.enabled ? 'enabled' : 'disabled',
                });
              }
            } else {
              this.notice = 'Update submitted. Check its approval status and refresh to confirm the active setting.';
            }
          },
          error: () => {
            this.pendingId = null;
            this.error = 'The update could not be confirmed. Refresh to check the saved setting before retrying.';
          },
        });
      });
  }

  /**
   * Popover function
   * @param template TemplateRef<any>.
   * @param target HTMLElement | ElementRef<any>.
   * @param position String.
   * @param backdrop Boolean.
   */
  showPopover(
    template: TemplateRef<any>,
    target: HTMLElement | ElementRef<any>,
    position: string,
    backdrop: boolean,
  ): void {
    setTimeout(() => this.popoverService.open(template, target, position, backdrop, {}), 200);
  }

  /**
   * To show popover.
   */
  ngAfterViewInit() {
    if (this.configurationWizardService.showConfigurationsPage === true) {
      setTimeout(() => {
        this.showPopover(this.templateFilter, this.filter.nativeElement, 'bottom', true);
      });
    }

    if (this.configurationWizardService.showConfigurationsList === true) {
      setTimeout(() => {
        this.showPopover(this.templateConfigurationsTable, this.configurationsTable.nativeElement, 'top', true);
      });
    }
  }

  /**
   * Next Step (Scheduler Jobs System Page) Configuration Wizard.
   */
  nextStep() {
    this.configurationWizardService.showConfigurationsPage = false;
    this.configurationWizardService.showConfigurationsList = false;
    this.configurationWizardService.showSchedulerJobs = true;
    this.router.navigate(['/system']);
  }

  /**
   * Previous Step (Global Configurations System Page) Configuration Wizard.
   */
  previousStep() {
    this.configurationWizardService.showConfigurationsPage = false;
    this.configurationWizardService.showConfigurationsList = false;
    this.configurationWizardService.showConfigurations = true;
    this.router.navigate(['/system']);
  }
}

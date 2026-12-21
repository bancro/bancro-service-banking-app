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
import { ActivatedRoute, Router } from '@angular/router';
import { SelectionModel } from '@angular/cdk/collections';
import { MatDialog } from '@angular/material/dialog';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { ConfirmationDialogComponent } from 'app/shared/confirmation-dialog/confirmation-dialog.component';
import { ErrorDialogComponent } from 'app/shared/error-dialog/error-dialog.component';

/** rxjs Imports */
import { SystemService } from '../../system.service';

/** Custom Services */
import { PopoverService } from '../../../configuration-wizard/popover/popover.service';
import { ConfigurationWizardService } from '../../../configuration-wizard/configuration-wizard.service';

/** Custom Dialog Component */
import { NextStepDialogComponent } from '../../../configuration-wizard/next-step-dialog/next-step-dialog.component';
import { CustomParametersPopoverComponent } from './custom-parameters-popover/custom-parameters-popover.component';

/**
 * Manage scheduler jobs component.
 */
@Component({
  selector: 'mifosx-manage-scheduler-jobs',
  templateUrl: './manage-scheduler-jobs.component.html',
  styleUrls: ['./manage-scheduler-jobs.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ManageSchedulerJobsComponent implements OnInit, AfterViewInit {
  /** Jobs data. */
  jobData: any;
  /** Scheduler data */
  schedulerData: any;
  /** Columns to be displayed in manage scheduler jobs table. */
  displayedColumns: string[] = [
    'select',
    'displayName',
    'active',
    'nextRunTime',
    'previousRunTime',
    'previousRunStatus',
    'currentlyRunning',
    'errorLog',
  ];
  /** Data source for manage scheduler jobs table. */
  dataSource = new MatTableDataSource<any>([]);
  loading = false;
  pending = false;
  error = '';
  jobsError = '';
  schedulerError = '';
  notice = '';
  search = '';
  /** Initialize Selection */
  selection = new SelectionModel<any>(true, []);
  /** Scheduler Status */
  schedulerActive = false;
  /** Jobs counter */
  jobsCounter: any = 0;

  /** Paginator for table. */
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  /** Sorter for manage scheduler jobs table. */
  @ViewChild(MatSort, { static: true }) sort: MatSort;

  /* Reference of scheduler status */
  @ViewChild('schedulerStatus', { static: true }) schedulerStatus: ElementRef<any>;
  /* Template for popover on scheduler status */
  @ViewChild('templateSchedulerStatus', { static: true }) templateSchedulerStatus: TemplateRef<any>;
  /* Reference of jobs table */
  @ViewChild('jobsTable', { static: true }) jobsTable: ElementRef<any>;
  /* Template for popover on jobs table */
  @ViewChild('templateJobsTable') templateJobsTable: TemplateRef<any>;

  /**
   * Retrieves the scheduler jobs data from `resolve`.
   * @param {ActivatedRoute} route Activated Route.
   * @param {Matdialog} matdialog Matdialog.
   * @param {Router} router Router for navigation.
   * @param {ConfigurationWizardService} configurationWizardService ConfigurationWizard Service.
   * @param {PopoverService} popoverService PopoverService.
   */
  constructor(
    private route: ActivatedRoute,
    private systemService: SystemService,
    private router: Router,
    private dialog: MatDialog,
    private configurationWizardService: ConfigurationWizardService,
    private popoverService: PopoverService,
    private authenticationService: AuthenticationService,
  ) {
    this.route.data.subscribe((data: { jobsScheduler: any }) => {
      if (data.jobsScheduler) {
        this.jobData = data.jobsScheduler[0];
        this.schedulerData = data.jobsScheduler[1];
      }
    });
  }

  /**
   * Filters data in manage scheduler jobs table based on passed value.
   * @param {string} filterValue Value to filter data.
   */
  can(permission: string): boolean {
    const permissions = this.authenticationService.getCredentials()?.permissions || [];
    return permissions.includes('ALL_FUNCTIONS') || permissions.includes(permission);
  }

  applyFilter(value: string) {
    this.search = value;
    this.dataSource.filter = value.trim().toLowerCase();
    this.selection.clear();
    this.paginator?.firstPage();
  }

  get eligibleJobs(): any[] {
    if (this.loading || this.jobsError) {
      return [];
    }
    return this.dataSource.filteredData.filter((job) => job.active && !job.currentlyRunning);
  }

  isAllSelected(): boolean {
    return this.eligibleJobs.length > 0 && this.eligibleJobs.every((job) => this.selection.isSelected(job));
  }

  masterToggle(): void {
    if (!this.can('EXECUTEJOB_SCHEDULER') || this.pending) {
      return;
    }
    const jobs = this.eligibleJobs;
    this.isAllSelected()
      ? jobs.forEach((job) => this.selection.deselect(job))
      : jobs.forEach((job) => this.selection.select(job));
  }

  toggleJob(job: any): void {
    if (this.can('EXECUTEJOB_SCHEDULER') && !this.pending && this.eligibleJobs.includes(job)) {
      this.selection.toggle(job);
    }
  }

  ngOnInit() {
    this.setJobs();
    this.getScheduler();
  }

  setJobs() {
    this.loading = true;
    this.jobsError = '';
    this.systemService.getJobs().subscribe({
      next: (jobs: any[]) => {
        this.dataSource.data = jobs || [];
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        this.jobsCounter = this.dataSource.data.length;
        this.selection.clear();
        this.dataSource.filter = this.search.trim().toLowerCase();
        this.dataSource.sortingDataAccessor = (item, property) => {
          if (property === 'previousRunStatus' || property === 'errorLog') {
            return item.lastRunHistory?.status || '';
          }
          if (property === 'previousRunTime') {
            return item.lastRunHistory?.jobRunStartTime || '';
          }
          return item[property] == null ? '' : item[property];
        };
        this.loading = false;
      },
      error: (response) => {
        this.loading = false;
        this.dataSource.data = [];
        this.selection.clear();
        this.jobsCounter = 0;
        this.jobsError = this.loadError(response, 'Jobs could not be loaded. Refresh to try again.');
      },
    });
  }

  getScheduler() {
    this.schedulerError = '';
    this.schedulerData = null;
    this.systemService.getScheduler().subscribe({
      next: (data) => {
        this.schedulerData = data;
        this.schedulerActive = !!data.active;
      },
      error: (response) => {
        this.schedulerError = this.loadError(
          response,
          'The scheduler status could not be loaded. Refresh before changing it.',
        );
        this.schedulerData = null;
      },
    });
  }

  private loadError(response: any, fallback: string): string {
    return response?.error?.userMessageGlobalisationCode === 'error.msg.invalid.instance.type'
      ? 'Scheduled processing is unavailable on this server. Open the batch-processing server to manage jobs.'
      : fallback;
  }

  changeScheduler(command: 'start' | 'stop'): void {
    if (!this.can('UPDATE_SCHEDULER') || this.pending || !this.schedulerData) {
      return;
    }
    this.pending = true;
    this.dialog
      .open(ConfirmationDialogComponent, {
        width: '520px',
        maxWidth: '95vw',
        data: {
          heading: command === 'start' ? 'Activate scheduler' : 'Suspend scheduler',
          dialogContext:
            command === 'start'
              ? 'Activate scheduled processing for this tenant'
              : 'Suspend scheduled processing for this tenant',
          type: 'warning',
        },
      })
      .afterClosed()
      .subscribe((response) => {
        if (!response?.confirm) {
          this.pending = false;
          return;
        }
        this.systemService.runCommandOnScheduler(command).subscribe({
          next: () => {
            this.pending = false;
            this.getScheduler();
          },
          error: () => {
            this.pending = false;
            this.error = 'The scheduler could not be updated. Its status has not been confirmed.';
            this.getScheduler();
          },
        });
      });
  }

  isAnyJobSelected(): boolean {
    return this.selection.selected.some((job) => this.eligibleJobs.includes(job));
  }

  runSelectedJobs(): void {
    if (!this.can('EXECUTEJOB_SCHEDULER') || this.pending) {
      return;
    }
    const jobs = this.selection.selected.filter((job) => this.eligibleJobs.includes(job));
    if (!jobs.length) {
      return;
    }
    this.pending = true;
    this.dialog
      .open(ConfirmationDialogComponent, {
        width: '560px',
        maxWidth: '95vw',
        data: {
          heading: 'Run selected jobs',
          dialogContext: 'Run ' + jobs.map((job) => job.displayName).join(', ') + ' now',
          type: 'warning',
        },
      })
      .afterClosed()
      .subscribe(async (response) => {
        if (!response?.confirm) {
          this.pending = false;
          return;
        }
        this.error = '';
        const results = await Promise.all(
          jobs.map((job) =>
            Promise.resolve()
              .then(() => this.systemService.runSelectedJob(job.jobId))
              .then(
                () => true,
                () => false,
              ),
          ),
        );
        const failed = jobs.filter((job, index) => !results[index]);
        this.notice =
          jobs.length - failed.length + ' job request(s) accepted. Check run history for the final outcome.';
        this.pending = false;
        this.setJobs();
        if (failed.length) {
          this.error =
            'Could not start: ' + failed.map((job) => job.displayName).join(', ') + '. Review before retrying.';
        }
      });
  }

  openError(job: any, event: Event): void {
    event.stopPropagation();
    this.dialog.open(ErrorDialogComponent, {
      width: '760px',
      maxWidth: '95vw',
      data:
        job.lastRunHistory?.jobRunErrorLog || 'No error details were supplied. Open run history for more information.',
    });
  }

  refresh(): void {
    if (!this.pending) {
      this.setJobs();
      this.getScheduler();
    }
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
    if (this.configurationWizardService.showSchedulerJobsPage === true) {
      setTimeout(() => {
        this.showPopover(this.templateSchedulerStatus, this.schedulerStatus.nativeElement, 'bottom', true);
      });
    }
    if (this.configurationWizardService.showSchedulerJobsList === true) {
      setTimeout(() => {
        this.showPopover(this.templateJobsTable, this.jobsTable.nativeElement, 'top', true);
      });
    }
  }

  /**
   * Opens Dialog for next step.
   */
  nextStep() {
    this.configurationWizardService.showSchedulerJobsPage = false;
    this.configurationWizardService.showSchedulerJobsList = false;
    this.openNextStepDialog();
  }

  /**
   * Previous Step (Scheduler Jobs) Configuration Wizard.
   */
  previousStep() {
    this.configurationWizardService.showSchedulerJobsPage = false;
    this.configurationWizardService.showSchedulerJobsList = false;
    this.configurationWizardService.showSchedulerJobs = true;
    this.router.navigate(['/system']);
  }

  /**
   * Next Step (Accounting) Dialog Configuration Wizard.
   */
  openNextStepDialog() {
    const nextStepDialogRef = this.dialog.open(NextStepDialogComponent, {
      data: {
        nextStepName: 'Setup Accounting',
        previousStepName: 'System',
        stepPercentage: 60,
      },
    });
    nextStepDialogRef.afterClosed().subscribe((response: { nextStep: boolean }) => {
      if (response?.nextStep) {
        this.configurationWizardService.showSchedulerJobsPage = false;
        this.configurationWizardService.showSchedulerJobsList = false;
        this.configurationWizardService.showChartofAccounts = true;
        this.router.navigate(['/accounting']);
      } else {
        this.configurationWizardService.showSchedulerJobsPage = false;
        this.configurationWizardService.showSchedulerJobsList = false;
        this.router.navigate(['/home']);
      }
    });
  }

  /**
   * Open Custom Parameters Dialog
   */
  openCustomParametersDialog() {
    if (!this.can('EXECUTEJOB_SCHEDULER') || this.pending) {
      return;
    }
    const jobs = this.selection.selected.filter((job) => this.eligibleJobs.includes(job));
    if (!jobs.length) {
      return;
    }
    this.dialog
      .open(CustomParametersPopoverComponent, {
        width: '920px',
        maxWidth: '96vw',
        data: { selectedJobs: new SelectionModel<any>(true, jobs) },
      })
      .afterClosed()
      .subscribe(() => this.refresh());
  }
}

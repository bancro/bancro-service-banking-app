import { SelectionModel } from '@angular/cdk/collections';
import { Component, Inject, OnInit, QueryList, ViewChildren, ChangeDetectionStrategy } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { CustomParametersTableComponent } from './custom-parameters-table/custom-parameters-table.component';
import { SystemService } from 'app/system/system.service';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { ConfirmationDialogComponent } from 'app/shared/confirmation-dialog/confirmation-dialog.component';
interface SelectedJobsDataType {
  selectedJobs: SelectionModel<JobDataType>;
  parameterValue: string;
}

export interface JobIdAndParameterType {
  jobId: string;
  displayName: string;
  jobParameters: JobParameterType[];
}

export interface RunJobWithParamPayloadType {
  jobParameters: JobParameterType[];
}

export interface JobParameterType {
  parameterName: string;
  parameterValue: string;
}

interface JobDataType {
  active: boolean;
  cronExpression: string;
  currentlyRunning: boolean;
  displayName: string;
  jobId: number;
  lastRunHistory: {
    jobRunEndTime: string;
    jobRunStartTime: string;
    status: string;
    triggerType: string;
    version: number;
  };
  nextRunTime: string;
  jobParameters: JobParameterType[];
}

@Component({
  selector: 'mifosx-custom-parameters-popover',
  templateUrl: './custom-parameters-popover.component.html',
  styleUrls: ['./custom-parameters-popover.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CustomParametersPopoverComponent implements OnInit {
  @ViewChildren(CustomParametersTableComponent) tableComponents: QueryList<CustomParametersTableComponent>;
  selectedJobs: JobDataType[] = [];
  pending = false;
  error = '';
  messages: { jobId: string; message: string; success: boolean }[] = [];
  completedIds = new Set<string>();
  constructor(
    private systemService: SystemService,
    @Inject(MAT_DIALOG_DATA) public data: SelectedJobsDataType,
    private authenticationService: AuthenticationService,
    private dialog: MatDialog,
    private dialogRef: MatDialogRef<CustomParametersPopoverComponent>,
  ) {}
  ngOnInit() {
    this.selectedJobs = this.data.selectedJobs.selected
      .filter((job) => job.active && !job.currentlyRunning)
      .map((job) => ({ ...job, jobParameters: (job.jobParameters || []).map((parameter) => ({ ...parameter })) }));
  }
  get canExecute(): boolean {
    const permissions = this.authenticationService.getCredentials()?.permissions || [];
    return permissions.includes('ALL_FUNCTIONS') || permissions.includes('EXECUTEJOB_SCHEDULER');
  }
  get complete(): boolean {
    return this.selectedJobs.length > 0 && this.completedIds.size === this.selectedJobs.length;
  }
  runSelectedJobs() {
    if (this.pending || !this.canExecute || this.complete || !this.selectedJobs.length) {
      return;
    }
    const tables = this.tableComponents.toArray().filter((table) => !this.completedIds.has(String(table.jobId)));
    if (tables.some((table) => table.validationError)) {
      this.error = 'Correct the parameter fields before continuing.';
      return;
    }
    const jobs = tables.map((table) => table.getTableData());
    if (!jobs.length) {
      return;
    }
    this.pending = true;
    this.error = '';
    this.dialogRef.disableClose = true;
    this.dialog
      .open(ConfirmationDialogComponent, {
        width: '560px',
        maxWidth: '95vw',
        data: {
          heading: 'Run jobs with custom parameters',
          dialogContext: 'Run ' + jobs.map((job) => job.displayName).join(', ') + ' with the entered parameters',
          type: 'warning',
        },
      })
      .afterClosed()
      .subscribe(async (response) => {
        if (!response?.confirm) {
          this.pending = false;
          this.dialogRef.disableClose = false;
          return;
        }
        const results = await Promise.all(
          jobs.map((job) =>
            Promise.resolve()
              .then(() =>
                this.systemService.runSelectedJobWithParameters(job.jobId, { jobParameters: job.jobParameters }),
              )
              .then(
                () => true,
                () => false,
              ),
          ),
        );
        results.forEach((result, index) => {
          const job = jobs[index];
          const success = result;
          if (success) {
            this.completedIds.add(String(job.jobId));
          }
          this.messages = this.messages.filter((message) => message.jobId !== String(job.jobId));
          this.messages.push({
            jobId: String(job.jobId),
            success,
            message:
              job.displayName +
              (success
                ? ': request accepted. Check run history for its outcome.'
                : ': request failed. Review and retry this job.'),
          });
        });
        this.pending = false;
        this.dialogRef.disableClose = false;
      });
  }
}

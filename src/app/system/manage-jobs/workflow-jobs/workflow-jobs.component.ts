import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormControl } from '@angular/forms';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { forkJoin, Subject } from 'rxjs';
import { takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { ConfirmationDialogComponent } from 'app/shared/confirmation-dialog/confirmation-dialog.component';
import { SystemService } from 'app/system/system.service';

interface WorkflowStep {
  stepName: string;
  order: number;
  stepDescription?: string;
}

@Component({
  selector: 'mifosx-workflow-jobs',
  templateUrl: './workflow-jobs.component.html',
  styleUrls: ['./workflow-jobs.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class WorkflowJobsComponent implements OnInit, OnDestroy {
  jobName = new UntypedFormControl('');
  stepChoice = new UntypedFormControl('');
  jobNameOptions: string[] = [];
  jobStepsData: WorkflowStep[] = [];
  private savedSteps: WorkflowStep[] = [];
  private availableSteps: WorkflowStep[] = [];
  loading = false;
  pending = false;
  loaded = false;
  error = '';
  notice = '';
  private destroyed = new Subject<void>();
  private confirmation: MatDialogRef<any>;
  constructor(
    private systemService: SystemService,
    private auth: AuthenticationService,
    public dialog: MatDialog,
  ) {}
  get canUpdate(): boolean {
    const permissions = this.auth.getCredentials()?.permissions || [];
    return permissions.includes('ALL_FUNCTIONS') || permissions.includes('UPDATE_BATCH_BUSINESS_STEP');
  }
  get stepOrderHasChanged(): boolean {
    return this.jobStepsData.map((s) => s.stepName).join('|') !== this.savedSteps.map((s) => s.stepName).join('|');
  }
  get jobAvailableStepsData(): WorkflowStep[] {
    return this.availableSteps.filter((s) => !this.jobStepsData.some((row) => row.stepName === s.stepName));
  }
  get editable(): boolean {
    return this.canUpdate && this.loaded && !this.loading && !this.pending && !this.error;
  }
  ngOnInit(): void {
    this.refresh();
  }
  refresh(): void {
    if (this.loading || this.pending || this.stepOrderHasChanged) {
      return;
    }
    this.loading = true;
    this.loaded = false;
    this.error = '';
    this.systemService
      .getWorkflowJobNames()
      .pipe(timeout(30000), takeUntil(this.destroyed))
      .subscribe({
        next: (data) => {
          this.jobNameOptions = [...(data.businessJobs || [])].sort((a, b) => a.localeCompare(b));
          this.loading = false;
          if (this.jobNameOptions.includes(this.jobName.value)) {
            this.loadSteps();
          } else {
            this.jobName.setValue('');
            this.jobStepsData = [];
            this.savedSteps = [];
          }
        },
        error: (response) => this.fail(response),
      });
  }
  selectJob(): void {
    if (this.loading || this.pending || this.stepOrderHasChanged) {
      return;
    }
    this.notice = '';
    this.loadSteps();
  }
  private loadSteps(): void {
    const name = this.jobName.value;
    if (!name || !this.jobNameOptions.includes(name)) {
      return;
    }
    this.loading = true;
    this.loaded = false;
    this.error = '';
    this.jobStepsData = [];
    this.savedSteps = [];
    this.stepChoice.setValue('');
    forkJoin([
      this.systemService.getWorkflowJobSteps(name),
      this.systemService.getAvailablesJobSteps(name.split('_')[0]),
    ])
      .pipe(timeout(30000), takeUntil(this.destroyed))
      .subscribe({
        next: ([configured, available]) => {
          this.savedSteps = [...(configured.businessSteps || [])]
            .map((step) => ({ ...step }))
            .sort((a, b) => a.order - b.order);
          this.jobStepsData = this.savedSteps.map((step) => ({ ...step }));
          this.availableSteps = [...(available.availableBusinessSteps || [])].sort((a, b) =>
            a.stepName.localeCompare(b.stepName),
          );
          this.loading = false;
          this.loaded = true;
        },
        error: (response) => this.fail(response),
      });
  }
  private fail(response: any): void {
    this.loading = false;
    this.loaded = false;
    this.error =
      response?.error?.userMessageGlobalisationCode === 'error.msg.invalid.instance.type'
        ? 'Workflow configuration is unavailable on this server. Open the batch-processing server to manage it.'
        : 'Workflow configuration could not be loaded. Refresh to try again.';
  }
  move(index: number, direction: number): void {
    const target = index + direction;
    if (
      !this.editable ||
      index < 0 ||
      index >= this.jobStepsData.length ||
      target < 0 ||
      target >= this.jobStepsData.length
    ) {
      return;
    }
    const steps = [...this.jobStepsData];
    [steps[index], steps[target]] = [steps[target], steps[index]];
    this.jobStepsData = steps.map((step, i) => ({ ...step, order: i + 1 }));
  }
  addJobStep(): void {
    if (!this.editable) {
      return;
    }
    const step = this.jobAvailableStepsData.find((item) => item.stepName === this.stepChoice.value);
    if (!step) {
      return;
    }
    this.jobStepsData = [...this.jobStepsData, { ...step, order: this.jobStepsData.length + 1 }];
    this.stepChoice.setValue('');
  }
  removeJobStep(index: number): void {
    if (!this.editable || index < 0 || index >= this.jobStepsData.length) {
      return;
    }
    this.jobStepsData = this.jobStepsData.filter((_, i) => i !== index).map((step, i) => ({ ...step, order: i + 1 }));
  }
  cancel(): void {
    if (this.pending || this.loading) {
      return;
    }
    this.jobStepsData = this.savedSteps.map((step) => ({ ...step }));
    this.stepChoice.setValue('');
    this.notice = 'Unsaved changes discarded.';
  }
  saveChanges(): void {
    if (!this.editable || !this.stepOrderHasChanged || !this.jobStepsData.length) {
      return;
    }
    const name = this.jobName.value;
    const payload = { businessSteps: this.jobStepsData.map((step, i) => ({ stepName: step.stepName, order: i + 1 })) };
    const snapshot = JSON.stringify(payload);
    this.pending = true;
    this.confirmation = this.dialog.open(ConfirmationDialogComponent, {
      width: '560px',
      maxWidth: '95vw',
      data: {
        heading: 'Update workflow',
        type: 'warning',
        dialogContext:
          'Submit the ' + payload.businessSteps.length + ' configured steps for ' + name + ' in the displayed order',
      },
    });
    this.confirmation
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((response) => {
        if (
          !response?.confirm ||
          !this.canUpdate ||
          this.jobName.value !== name ||
          snapshot !==
            JSON.stringify({
              businessSteps: this.jobStepsData.map((step, i) => ({ stepName: step.stepName, order: i + 1 })),
            })
        ) {
          this.pending = false;
          return;
        }
        this.systemService
          .putWorkflowJobSteps(name, payload)
          .pipe(timeout(30000), takeUntil(this.destroyed))
          .subscribe({
            next: () => {
              this.pending = false;
              this.notice =
                'Request submitted. The list shows confirmed server steps; pending approvals may not appear yet.';
              this.loadSteps();
            },
            error: () => {
              this.pending = false;
              this.error =
                'The update could not be confirmed. Your edits are retained. Cancel and refresh to check the saved workflow before retrying.';
            },
          });
      });
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.confirmation?.close(false);
  }
}

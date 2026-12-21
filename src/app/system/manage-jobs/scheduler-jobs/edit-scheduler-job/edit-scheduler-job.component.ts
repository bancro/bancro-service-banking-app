import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntypedFormBuilder, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { SystemService } from 'app/system/system.service';
import { AuthenticationService } from 'app/core/authentication/authentication.service';

@Component({
  selector: 'mifosx-edit-scheduler-job',
  templateUrl: './edit-scheduler-job.component.html',
  styleUrls: ['./edit-scheduler-job.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditSchedulerJobComponent implements OnInit, OnDestroy {
  jobData: any;
  jobForm: any;
  saving = false;
  error = '';
  private destroyed = new Subject<void>();
  constructor(
    private route: ActivatedRoute,
    private systemService: SystemService,
    private router: Router,
    private formBuilder: UntypedFormBuilder,
    private authenticationService: AuthenticationService,
  ) {
    this.route.data.pipe(takeUntil(this.destroyed)).subscribe((data: { jobSelected: any }) => {
      this.jobData = data.jobSelected;
    });
  }
  get canEdit(): boolean {
    const permissions = this.authenticationService.getCredentials()?.permissions || [];
    return permissions.includes('ALL_FUNCTIONS') || permissions.includes('UPDATE_SCHEDULER');
  }
  ngOnInit() {
    this.createJobForm();
  }
  createJobForm() {
    this.jobForm = this.formBuilder.group({
      displayName: [this.jobData?.displayName || '', [Validators.required, Validators.pattern(/\S/)]],
      cronExpression: [
        this.jobData?.cronExpression || '',
        [Validators.required, Validators.pattern(/^\s*\S+(?:\s+\S+){5,6}\s*$/)],
      ],
      active: [!!this.jobData?.active],
    });
  }
  submit() {
    if (this.saving || !this.canEdit || !this.jobData?.jobId) {
      return;
    }
    this.jobForm.markAllAsTouched();
    if (this.jobForm.invalid) {
      return;
    }
    this.saving = true;
    this.error = '';
    const value = this.jobForm.value;
    this.systemService
      .updateScheduler(this.jobData.jobId, {
        displayName: value.displayName.trim(),
        cronExpression: value.cronExpression.trim(),
        active: value.active,
      })
      .pipe(
        takeUntil(this.destroyed),
        finalize(() => (this.saving = false)),
      )
      .subscribe({
        next: () => this.router.navigate(['../'], { relativeTo: this.route }),
        error: () =>
          (this.error = 'The job could not be saved. Check the schedule and try again. Your changes are still here.'),
      });
  }
  ngOnDestroy() {
    this.destroyed.next();
    this.destroyed.complete();
  }
}

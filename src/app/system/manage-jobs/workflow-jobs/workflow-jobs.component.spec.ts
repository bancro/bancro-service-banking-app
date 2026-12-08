import { CommonModule } from '@angular/common';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { of, Subject, throwError } from 'rxjs';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SystemService } from 'app/system/system.service';
import { WorkflowJobsComponent } from './workflow-jobs.component';

describe('Workflow job editor safeguards', () => {
  let fixture: ComponentFixture<WorkflowJobsComponent>;
  let component: WorkflowJobsComponent;
  let service: any;
  let dialog: any;
  let confirm: Subject<any>;
  let save: Subject<any>;
  let permissions: string[];
  const saved = [
    { stepName: 'FIRST', order: 1 },
    { stepName: 'SECOND', order: 2 },
  ];
  beforeEach(async () => {
    confirm = new Subject();
    save = new Subject();
    permissions = ['UPDATE_BATCH_BUSINESS_STEP'];
    service = {
      getWorkflowJobNames: jasmine.createSpy().and.returnValue(of({ businessJobs: ['SAVINGS_COB', 'LOAN_COB'] })),
      getWorkflowJobSteps: jasmine.createSpy().and.returnValue(of({ businessSteps: saved })),
      getAvailablesJobSteps: jasmine
        .createSpy()
        .and.returnValue(
          of({ availableBusinessSteps: [...saved, { stepName: 'THIRD', stepDescription: 'Third step' }] }),
        ),
      putWorkflowJobSteps: jasmine.createSpy().and.returnValue(save),
    };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => confirm, close: jasmine.createSpy() }) };
    await TestBed.configureTestingModule({
      imports: [CommonModule, ReactiveFormsModule],
      declarations: [WorkflowJobsComponent],
      providers: [
        { provide: SystemService, useValue: service },
        { provide: MatDialog, useValue: dialog },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
    fixture = TestBed.createComponent(WorkflowJobsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.jobName.setValue('LOAN_COB');
    component.selectJob();
    fixture.detectChanges();
  });
  afterEach(() => fixture.destroy());
  it('renders a native selector and ordered table without Material form controls', () => {
    expect(component.jobNameOptions).toEqual(['LOAN_COB', 'SAVINGS_COB']);
    expect(fixture.nativeElement.querySelector('select')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('mat-form-field')).toBeNull();
    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(2);
    expect(service.getAvailablesJobSteps).toHaveBeenCalledWith('LOAN');
  });
  it('restores the independently saved order on Cancel without changing the server response', () => {
    component.move(0, 1);
    expect(component.stepOrderHasChanged).toBe(true);
    expect(saved[0].stepName).toBe('FIRST');
    component.cancel();
    expect(component.jobStepsData).toEqual(saved);
    expect(component.stepOrderHasChanged).toBe(false);
    expect(service.putWorkflowJobSteps).not.toHaveBeenCalled();
  });
  it('links only valid unlinked steps, prevents duplicates and can restore an unlink', () => {
    component.stepChoice.setValue('FIRST');
    component.addJobStep();
    expect(component.jobStepsData.length).toBe(2);
    component.stepChoice.setValue('THIRD');
    component.addJobStep();
    expect(component.jobStepsData[2].order).toBe(3);
    component.stepChoice.setValue('THIRD');
    component.addJobStep();
    expect(component.jobStepsData.length).toBe(3);
    component.removeJobStep(0);
    expect(component.jobStepsData[0].order).toBe(1);
    component.cancel();
    expect(component.jobStepsData).toEqual(saved);
  });
  it('guards move boundaries and rejects invalid row indices', () => {
    component.move(0, -1);
    component.move(1, 1);
    component.move(-1, 1);
    component.removeJobStep(12);
    expect(component.jobStepsData).toEqual(saved);
    expect(component.stepOrderHasChanged).toBe(false);
  });
  it('blocks all local mutations and submission without the backend update permission', () => {
    permissions = ['READ_SCHEDULER'];
    component.move(0, 1);
    component.removeJobStep(0);
    component.stepChoice.setValue('THIRD');
    component.addJobStep();
    component.saveChanges();
    expect(component.jobStepsData).toEqual(saved);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('keeps dirty edits when refresh or another selection is requested', () => {
    component.move(0, 1);
    component.refresh();
    component.selectJob();
    expect(service.getWorkflowJobSteps).toHaveBeenCalledTimes(1);
    expect(service.getWorkflowJobNames).toHaveBeenCalledTimes(1);
  });
  it('treats a dismissed confirmation as Cancel and does not submit', () => {
    component.move(0, 1);
    component.saveChanges();
    confirm.next(undefined);
    expect(component.pending).toBe(false);
    expect(component.stepOrderHasChanged).toBe(true);
    expect(service.putWorkflowJobSteps).not.toHaveBeenCalled();
  });
  it('submits an ordered snapshot only once while confirmation and request are pending', () => {
    component.move(0, 1);
    component.saveChanges();
    component.saveChanges();
    component.move(0, 1);
    expect(dialog.open).toHaveBeenCalledTimes(1);
    confirm.next({ confirm: true });
    component.saveChanges();
    expect(service.putWorkflowJobSteps).toHaveBeenCalledTimes(1);
    expect(service.putWorkflowJobSteps).toHaveBeenCalledWith('LOAN_COB', {
      businessSteps: [
        { stepName: 'SECOND', order: 1 },
        { stepName: 'FIRST', order: 2 },
      ],
    });
  });
  it('reloads confirmed steps after submission rather than displaying pending approval as saved', () => {
    component.move(0, 1);
    component.saveChanges();
    confirm.next({ confirm: true });
    save.next(null);
    expect(service.getWorkflowJobSteps).toHaveBeenCalledTimes(2);
    expect(component.jobStepsData).toEqual(saved);
    expect(component.notice).toContain('pending approvals');
    expect(component.stepOrderHasChanged).toBe(false);
  });
  it('retains edits after a failed save and requires Cancel plus refresh before retry', () => {
    component.move(0, 1);
    component.saveChanges();
    confirm.next({ confirm: true });
    save.error({ status: 500 });
    expect(component.stepOrderHasChanged).toBe(true);
    expect(component.error).toContain('retained');
    component.saveChanges();
    expect(service.putWorkflowJobSteps).toHaveBeenCalledTimes(1);
    component.cancel();
    component.refresh();
    expect(component.editable).toBe(true);
  });
  it('distinguishes unavailable server mode from an empty workflow', () => {
    service.getWorkflowJobNames.and.returnValue(
      throwError({ error: { userMessageGlobalisationCode: 'error.msg.invalid.instance.type' } }),
    );
    component.refresh();
    expect(component.error).toContain('batch-processing server');
    expect(component.loaded).toBe(false);
  });
  it('clears old steps and disables editing after a different workflow fails to load', () => {
    service.getWorkflowJobSteps.and.returnValue(throwError({ status: 500 }));
    component.jobName.setValue('SAVINGS_COB');
    component.selectJob();
    expect(component.jobStepsData.length).toBe(0);
    expect(component.editable).toBe(false);
    expect(component.error).toContain('Refresh');
  });
  it('does not submit an unchanged or empty workflow', () => {
    component.saveChanges();
    component.removeJobStep(1);
    component.removeJobStep(0);
    component.saveChanges();
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('cancels pending confirmations when the form is destroyed', () => {
    component.move(0, 1);
    component.saveChanges();
    fixture.destroy();
    confirm.next({ confirm: true });
    expect(service.putWorkflowJobSteps).not.toHaveBeenCalled();
  });
  it('rechecks update permission after confirmation', () => {
    component.move(0, 1);
    component.saveChanges();
    permissions = ['READ_SCHEDULER'];
    confirm.next({ confirm: true });
    expect(service.putWorkflowJobSteps).not.toHaveBeenCalled();
    expect(component.pending).toBe(false);
  });
  it('rejects a changed workflow selection after confirmation', () => {
    component.move(0, 1);
    component.saveChanges();
    component.jobName.setValue('SAVINGS_COB');
    confirm.next({ confirm: true });
    expect(service.putWorkflowJobSteps).not.toHaveBeenCalled();
    expect(component.pending).toBe(false);
  });
  it('rejects a draft changed outside the locked controls', () => {
    component.move(0, 1);
    component.saveChanges();
    component.jobStepsData[0].stepName = 'THIRD';
    confirm.next({ confirm: true });
    expect(service.putWorkflowJobSteps).not.toHaveBeenCalled();
  });
  it('unlocks a stalled save while retaining edits and blocking blind retry', fakeAsync(() => {
    component.move(0, 1);
    component.saveChanges();
    confirm.next({ confirm: true });
    tick(30001);
    expect(component.pending).toBe(false);
    expect(component.error).toContain('retained');
    component.saveChanges();
    expect(service.putWorkflowJobSteps).toHaveBeenCalledTimes(1);
  }));
  it('releases loading when workflow names never arrive', fakeAsync(() => {
    service.getWorkflowJobNames.and.returnValue(new Subject());
    component.refresh();
    tick(30001);
    expect(component.loading).toBe(false);
    expect(component.loaded).toBe(false);
    expect(component.error).toContain('Refresh');
  }));
  it('releases loading when one step request stalls', fakeAsync(() => {
    service.getWorkflowJobSteps.and.returnValue(new Subject());
    component.selectJob();
    tick(30001);
    expect(component.loading).toBe(false);
    expect(component.loaded).toBe(false);
  }));
});

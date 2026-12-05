import { of, Subject, throwError } from 'rxjs';
import { ManageSchedulerJobsComponent } from './manage-scheduler-jobs.component';

describe('Scheduler directory safeguards', () => {
  let component: ManageSchedulerJobsComponent;
  let service: any;
  let dialog: any;
  let confirm: Subject<any>;
  let permissions: string[];
  const jobs = [
    { jobId: 1, displayName: 'Daily close', active: true, currentlyRunning: false },
    { jobId: 2, displayName: 'Daily accrual', active: false, currentlyRunning: false },
    { jobId: 3, displayName: 'Daily running', active: true, currentlyRunning: true },
    { jobId: 4, displayName: 'Monthly report', active: true, currentlyRunning: false },
  ];
  beforeEach(() => {
    confirm = new Subject();
    permissions = ['ALL_FUNCTIONS'];
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => confirm }) };
    service = {
      getJobs: jasmine.createSpy().and.returnValue(of(jobs)),
      getScheduler: jasmine.createSpy().and.returnValue(of({ active: true })),
      runCommandOnScheduler: jasmine.createSpy().and.returnValue(of({})),
      runSelectedJob: jasmine.createSpy().and.returnValue(Promise.resolve({})),
    };
    component = new ManageSchedulerJobsComponent(
      { data: of({}) } as any,
      service,
      { navigate: jasmine.createSpy() } as any,
      dialog,
      {} as any,
      {} as any,
      { getCredentials: () => ({ permissions }) } as any,
    );
    component.ngOnInit();
  });
  it('selects only runnable matching jobs and clears hidden selections when filtering', () => {
    component.masterToggle();
    expect(component.selection.selected.map((job) => job.jobId)).toEqual([1, 4]);
    component.applyFilter('daily');
    expect(component.selection.selected.length).toBe(0);
    component.masterToggle();
    expect(component.selection.selected.map((job) => job.jobId)).toEqual([1]);
    expect(component.isAllSelected()).toBe(true);
    component.masterToggle();
    expect(component.selection.isEmpty()).toBe(true);
  });
  it('does not select inactive/running jobs or expose handler access to a read-only role', () => {
    component.toggleJob(jobs[1]);
    component.toggleJob(jobs[2]);
    expect(component.selection.isEmpty()).toBe(true);
    permissions = ['READ_SCHEDULER'];
    component.masterToggle();
    component.toggleJob(jobs[0]);
    component.changeScheduler('stop');
    component.selection.select(jobs[0]);
    component.runSelectedJobs();
    component.openCustomParametersDialog();
    expect(dialog.open).not.toHaveBeenCalled();
    expect(service.runCommandOnScheduler).not.toHaveBeenCalled();
    expect(service.runSelectedJob).not.toHaveBeenCalled();
  });
  it('requires confirmation and safely handles dismissal', () => {
    component.selection.select(jobs[0]);
    component.runSelectedJobs();
    expect(service.runSelectedJob).not.toHaveBeenCalled();
    confirm.next(undefined);
    expect(component.pending).toBe(false);
    expect(service.runSelectedJob).not.toHaveBeenCalled();
  });
  it('reports partial failures and prevents duplicate submission while pending', async () => {
    service.runSelectedJob.and.callFake((id: number) =>
      id === 4 ? Promise.reject(new Error('failed')) : Promise.resolve({}),
    );
    component.masterToggle();
    component.runSelectedJobs();
    component.runSelectedJobs();
    expect(dialog.open).toHaveBeenCalledTimes(1);
    confirm.next({ confirm: true });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(service.runSelectedJob.calls.allArgs()).toEqual([[1], [4]]);
    expect(component.notice).toContain('1 job request(s) accepted');
    expect(component.error).toContain('Monthly report');
    expect(component.pending).toBe(false);
  });
  it('confirms scheduler changes and surfaces API failure', () => {
    service.runCommandOnScheduler.and.returnValue(throwError(new Error('failed')));
    component.changeScheduler('stop');
    confirm.next({ confirm: true });
    expect(service.runCommandOnScheduler).toHaveBeenCalledWith('stop');
    expect(component.pending).toBe(false);
    expect(component.error).toContain('could not be updated');
  });
  it('handles loading failures and missing run history without throwing', () => {
    expect(component.dataSource.sortingDataAccessor(jobs[0], 'previousRunStatus')).toBe('');
    service.getJobs.and.returnValue(throwError(new Error('offline')));
    component.refresh();
    expect(component.loading).toBe(false);
    expect(component.jobsError).toContain('could not be loaded');
    expect(component.dataSource.data.length).toBe(0);
  });
  it('identifies the batch server restriction and clears stale selectable jobs', () => {
    const failure = { status: 405, error: { userMessageGlobalisationCode: 'error.msg.invalid.instance.type' } };
    component.masterToggle();
    service.getJobs.and.returnValue(throwError(failure));
    service.getScheduler.and.returnValue(throwError(failure));
    component.refresh();
    expect(component.jobsError).toContain('batch-processing server');
    expect(component.schedulerError).toBe(component.jobsError);
    expect(component.schedulerData).toBeNull();
    expect(component.selection.isEmpty()).toBe(true);
    component.changeScheduler('start');
    component.runSelectedJobs();
    expect(dialog.open).not.toHaveBeenCalled();
    service.getJobs.and.returnValue(of(jobs));
    service.getScheduler.and.returnValue(of({ active: false }));
    component.refresh();
    expect(component.jobsError).toBe('');
    expect(component.schedulerError).toBe('');
    expect(component.dataSource.data.length).toBe(4);
  });
  it('opens error details without triggering a row navigation', () => {
    const event = { stopPropagation: jasmine.createSpy() };
    component.openError(jobs[0], event as any);
    expect(event.stopPropagation).toHaveBeenCalled();
    expect(dialog.open.calls.mostRecent().args[1].data).toContain('No error details');
  });
  it('blocks execution of stale selections during refresh', () => {
    component.masterToggle();
    service.getJobs.and.returnValue(new Subject());
    component.setJobs();
    component.runSelectedJobs();
    component.openCustomParametersDialog();
    expect(component.isAnyJobSelected()).toBe(false);
    expect(dialog.open).not.toHaveBeenCalled();
    expect(service.runSelectedJob).not.toHaveBeenCalled();
  });
});

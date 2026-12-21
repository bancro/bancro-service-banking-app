import { SelectionModel } from '@angular/cdk/collections';
import { QueryList } from '@angular/core';
import { Subject } from 'rxjs';
import { CustomParametersPopoverComponent } from './custom-parameters-popover.component';

describe('Scheduler custom execution', () => {
  let component: CustomParametersPopoverComponent;
  let confirm: Subject<any>;
  let service: any;
  let dialog: any;
  let ref: any;
  let permissions: string[];
  beforeEach(() => {
    confirm = new Subject();
    permissions = ['EXECUTEJOB_SCHEDULER'];
    ref = { disableClose: false };
    service = { runSelectedJobWithParameters: jasmine.createSpy().and.returnValue(Promise.resolve({ status: 202 })) };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => confirm }) };
    component = new CustomParametersPopoverComponent(
      service,
      {
        selectedJobs: new SelectionModel<any>(true, [
          { jobId: 1, displayName: 'One', active: true, jobParameters: [] },
          { jobId: 2, displayName: 'Two', active: true, jobParameters: [] },
        ]),
      } as any,
      { getCredentials: () => ({ permissions }) } as any,
      dialog,
      ref,
    );
    component.ngOnInit();
    component.tableComponents = new QueryList();
    component.tableComponents.reset(
      [1, 2].map((id) => ({
        jobId: id,
        validationError: '',
        getTableData: (): { jobId: string; displayName: string; jobParameters: unknown[] } => ({
          jobId: String(id),
          displayName: id === 1 ? 'One' : 'Two',
          jobParameters: [],
        }),
      })) as any,
    );
  });
  it('does not execute before confirmation and releases the dialog on Cancel', () => {
    component.runSelectedJobs();
    expect(service.runSelectedJobWithParameters).not.toHaveBeenCalled();
    expect(ref.disableClose).toBe(true);
    confirm.next(undefined);
    expect(component.pending).toBe(false);
    expect(ref.disableClose).toBe(false);
  });
  it('reports partial outcomes and retries only failures without resubmitting accepted jobs', async () => {
    service.runSelectedJobWithParameters.and.callFake((id: string) =>
      id === '2' ? Promise.reject(new Error('offline')) : Promise.resolve({}),
    );
    component.runSelectedJobs();
    component.runSelectedJobs();
    expect(dialog.open).toHaveBeenCalledTimes(1);
    confirm.next({ confirm: true });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(component.messages.filter((row) => row.success).length).toBe(1);
    expect(component.completedIds.has('1')).toBe(true);
    confirm.complete();
    confirm = new Subject();
    service.runSelectedJobWithParameters.and.returnValue(Promise.resolve({}));
    component.runSelectedJobs();
    confirm.next({ confirm: true });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(service.runSelectedJobWithParameters.calls.allArgs().map((args: any[]) => args[0])).toEqual(['1', '2', '2']);
    expect(component.complete).toBe(true);
    expect(ref.disableClose).toBe(false);
  });
  it('blocks unauthorized and invalid submissions', () => {
    permissions = ['READ_SCHEDULER'];
    component.runSelectedJobs();
    expect(dialog.open).not.toHaveBeenCalled();
    permissions = ['EXECUTEJOB_SCHEDULER'];
    (component.tableComponents.first as any).validationError = 'Missing name';
    component.runSelectedJobs();
    expect(dialog.open).not.toHaveBeenCalled();
    expect(component.error).toContain('Correct');
  });
});

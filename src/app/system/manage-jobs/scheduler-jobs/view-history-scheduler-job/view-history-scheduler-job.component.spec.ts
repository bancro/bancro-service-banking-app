import { of } from 'rxjs';
import { ViewHistorySchedulerJobComponent } from './view-history-scheduler-job.component';

describe('Scheduler history', () => {
  let component: ViewHistorySchedulerJobComponent;
  let dialog: any;
  beforeEach(() => {
    dialog = { open: jasmine.createSpy() };
    component = new ViewHistorySchedulerJobComponent(
      {
        data: of({
          jobsSchedulerHistory: {
            pageItems: [
              { version: 1, jobRunStartTime: '2026-12-01', triggerType: 'cron', status: 'success' },
              {
                version: 12,
                jobRunStartTime: '2026-12-02',
                triggerType: 'manual',
                status: 'failed',
                jobRunErrorLog: 'Synthetic failure',
              },
            ],
          },
        }),
      } as any,
      dialog,
    );
    component.ngOnInit();
  });
  it('filters exact versions and resets pagination instead of accepting partial numeric input', () => {
    component.paginator = { firstPage: jasmine.createSpy() } as any;
    component.applyFilter('1');
    expect(component.dataSource.filteredData.map((row) => row.version)).toEqual([1]);
    component.applyFilter('1abc');
    expect(component.dataSource.filteredData.length).toBe(0);
    component.applyFilter('');
    expect(component.dataSource.filteredData.length).toBe(2);
    expect(component.paginator.firstPage).toHaveBeenCalledTimes(3);
  });
  it('sorts columns against actual API field names', () => {
    const row = component.dataSource.data[1];
    expect(component.dataSource.sortingDataAccessor(row, 'run_start_time')).toBe('2026-12-02');
    expect(component.dataSource.sortingDataAccessor(row, 'run_type')).toBe('manual');
  });
  it('opens error details without a close subscription that redirects away', () => {
    component.openError(12);
    expect(dialog.open.calls.mostRecent().args[1].data).toBe('Synthetic failure');
    component.openError(999);
    expect(dialog.open).toHaveBeenCalledTimes(1);
  });
  it('handles empty history and missing error text', () => {
    component.openError(1);
    expect(dialog.open.calls.mostRecent().args[1].data).toContain('No error details');
    component.jobHistoryData = undefined;
    component.setJobHistory();
    expect(component.dataSource.data).toEqual([]);
  });
});

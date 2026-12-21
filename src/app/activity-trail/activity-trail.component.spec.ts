import { FormBuilder } from '@angular/forms';
import { of, Subject, throwError } from 'rxjs';
import { ActivityTrailComponent } from './activity-trail.component';

describe('ActivityTrailComponent', () => {
  const service: any = {
    summary: jasmine.createSpy('summary').and.returnValue(of({ total: 350, failed: 0, teller: 150, payments: 200 })),
    searchPage: jasmine.createSpy('searchPage'),
  };

  beforeEach(() => {
    service.summary.calls.reset();
    service.summary.and.returnValue(of({ total: 350, failed: 0, teller: 150, payments: 200 }));
    service.searchPage.calls.reset();
    service.searchPage.and.returnValue(of({ totalFilteredRecords: 350, pageItems: [{ id: 'a-1' }] }));
  });

  it('exposes the complete documented filter set', () => {
    const component = new ActivityTrailComponent(new FormBuilder(), service);
    ['category', 'action', 'status', 'transactionReference', 'entityType', 'entityId', 'username', 'mine'].forEach(
      (name) => expect(component.filterForm.get(name)).toBeTruthy(),
    );
  });

  it('resets filters and refreshes the trail', () => {
    const component = new ActivityTrailComponent(new FormBuilder(), service);
    component.filterForm.patchValue({
      category: 'TELLER',
      action: 'COMMAND_APPROVED',
      username: 'checker',
      mine: true,
    });
    component.pageIndex = 3;
    component.pageSize = 100;
    component.reset();
    expect(component.filterForm.value).toEqual(
      jasmine.objectContaining({
        category: '',
        action: '',
        status: '',
        transactionReference: '',
        entityType: '',
        entityId: '',
        username: '',
        mine: false,
      }),
    );
    expect(service.summary).toHaveBeenCalled();
    expect(service.summary).toHaveBeenCalledWith(component.filterForm.value);
    expect(service.searchPage).toHaveBeenCalledWith(component.filterForm.value, 0, 25);
    expect(component.pageIndex).toBe(0);
    expect(component.pageSize).toBe(25);
    component.ngOnDestroy();
  });

  it('loads backend pages using applied filters and leaves unsaved filter edits pending', () => {
    const component = new ActivityTrailComponent(new FormBuilder(), service);
    component.filterForm.patchValue({ category: 'TELLER', mine: true });
    component.applyFilters();
    component.filterForm.patchValue({ category: 'PAYMENTS' });
    component.changePage({ pageIndex: 2, pageSize: 25, length: 350 });
    expect(service.searchPage.calls.mostRecent().args).toEqual([
      jasmine.objectContaining({ category: 'TELLER', mine: true }),
      50,
      25,
    ]);
    expect(component.totalRows).toBe(350);
    component.applyFilters();
    expect(component.pageIndex).toBe(0);
    expect(service.searchPage.calls.mostRecent().args[0].category).toBe('PAYMENTS');
    component.ngOnDestroy();
  });

  it('starts a new page size at the first page and clears the old selected detail', () => {
    const component = new ActivityTrailComponent(new FormBuilder(), service);
    component.selected = { id: 'old' };
    component.pageIndex = 3;
    component.changePage({ pageIndex: 1, pageSize: 100, length: 350 });
    expect(component.pageIndex).toBe(0);
    expect(component.selected).toBeUndefined();
    expect(service.searchPage.calls.mostRecent().args.slice(1)).toEqual([0, 100]);
    component.ngOnDestroy();
  });

  it('cancels stale pages and tears down pending requests', () => {
    const first = new Subject<any>();
    const second = new Subject<any>();
    service.searchPage.and.returnValues(first, second);
    const component = new ActivityTrailComponent(new FormBuilder(), service);
    component.ngOnInit();
    component.changePage({ pageIndex: 1, pageSize: 25, length: 350 });
    expect(first.observers.length).toBe(0);
    first.next({ totalFilteredRecords: 1, pageItems: [{ id: 'stale' }] });
    second.next({ totalFilteredRecords: 350, pageItems: [{ id: 'current' }] });
    expect(component.activities[0].id).toBe('current');
    component.ngOnDestroy();
    expect(second.observers.length).toBe(0);
  });

  it('recovers to the last valid page when the result count shrinks', () => {
    service.searchPage.and.returnValues(
      of({ totalFilteredRecords: 300, pageItems: [] }),
      of({ totalFilteredRecords: 300, pageItems: [{ id: 'last' }] }),
    );
    const component = new ActivityTrailComponent(new FormBuilder(), service);
    component.changePage({ pageIndex: 13, pageSize: 25, length: 350 });
    expect(component.pageIndex).toBe(11);
    expect(service.searchPage.calls.mostRecent().args.slice(1)).toEqual([275, 25]);
    expect(component.activities[0].id).toBe('last');
    component.ngOnDestroy();
  });

  it('clears stale rows and exits the loading state on a failed page request', () => {
    service.searchPage.and.returnValue(throwError({ status: 500 }));
    const component = new ActivityTrailComponent(new FormBuilder(), service);
    component.activities = [{ id: 'old' }];
    component.refresh();
    expect(component.loading).toBe(false);
    expect(component.activities).toEqual([]);
    expect(component.totalRows).toBe(0);
    expect(component.error).toContain('Unable to load activity');
    component.ngOnDestroy();
  });
});

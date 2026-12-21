import { Subject, of } from 'rxjs';
import { UntypedFormBuilder } from '@angular/forms';
import { GroupsDataSource } from './groups.datasource';
import { CentersDataSource } from '../centers/centers.datasource';
import { GroupsComponent } from './groups.component';
import { CentersComponent } from '../centers/centers.component';
import { CreateCenterComponent } from '../centers/create-center/create-center.component';

describe('Groups and Centers directory regressions', () => {
  for (const [label, Source, Component] of [
    ['Groups', GroupsDataSource, GroupsComponent],
    ['Centers', CentersDataSource, CentersComponent],
  ] as any[]) {
    it(label + ' shows pending, active and closed rows with the same server count', () => {
      const rows = [
        { id: 1, active: false },
        { id: 2, active: true },
        { id: 3, active: false },
      ];
      const service = {
        ['get' + label]: jasmine.createSpy().and.returnValue(of({ pageItems: rows, totalFilteredRecords: 3 })),
      };
      const source = new Source(service);
      let actual: any[];
      let count: number;
      source.connect(null).subscribe((value: any[]) => (actual = value));
      source.records$.subscribe((value: number) => (count = value));
      source['get' + label]([], '', '', 0, 10);
      expect(actual).toEqual(rows);
      expect(count).toBe(3);
      source.disconnect(null);
    });
    it(label + ' cancels stale searches and clears counts on failure', () => {
      const first = new Subject<any>();
      const second = new Subject<any>();
      const service = { ['get' + label]: jasmine.createSpy().and.returnValues(first, second) };
      const source = new Source(service);
      let actual: any[];
      let count: number;
      source.connect(null).subscribe((value: any[]) => (actual = value));
      source.records$.subscribe((value: number) => (count = value));
      source['get' + label]([], '', '', 0, 10);
      source['get' + label]([{ type: 'name', value: 'Test' }], '', '', 0, 10);
      expect(first.observers.length).toBe(0);
      first.next({ pageItems: [{ id: 99 }], totalFilteredRecords: 1 });
      second.error({ status: 403 });
      expect(actual).toEqual([]);
      expect(count).toBe(0);
      expect(source.error).toContain('Customers / ' + label);
      source.disconnect(null);
    });
    it(label + ' searches from page zero without a removed checkbox and preserves the name filter on paging', () => {
      const service = {
        ['get' + label]: jasmine.createSpy().and.returnValue(of({ pageItems: [], totalFilteredRecords: 0 })),
      };
      const c = new Component(service, { snapshot: { queryParamMap: { get: () => 'Created pending record' } } });
      c.paginator = { pageIndex: 0, pageSize: 10, page: new Subject() };
      c.sort = { active: '', direction: '', sortChange: new Subject() };
      c.ngOnInit();
      c.ngAfterViewInit();
      expect(c.name.value).toBe('Created pending record');
      c.paginator.pageIndex = 4;
      c.applyFilter(' Test 005 ', 'name');
      expect(c.paginator.pageIndex).toBe(0);
      expect(service['get' + label].calls.mostRecent().args[0][0].value).toBe('Test 005');
      c.paginator.pageIndex = 1;
      c.paginator.page.next({});
      expect(service['get' + label].calls.mostRecent().args[3]).toBe(10);
      expect(service['get' + label].calls.mostRecent().args[0][0].value).toBe('Test 005');
      c.ngOnDestroy();
      c.dataSource.disconnect(null);
    });
  }

  function centerFixture() {
    const request = new Subject<any>();
    const service = {
      createCenter: jasmine.createSpy().and.returnValue(request),
      getStaff: () => of({ staffOptions: [] }),
    };
    const router = { navigate: jasmine.createSpy() };
    const alerts = { alert: jasmine.createSpy() };
    const day = new Date(2026, 11, 4);
    const c = new CreateCenterComponent(
      new UntypedFormBuilder(),
      { data: of({ offices: [] }) } as any,
      router as any,
      service as any,
      { businessDate: day, language: { code: 'en' }, dateFormat: 'yyyy-MM-dd' } as any,
      { getGroupsByOfficeId: () => of([]) } as any,
      { formatDate: () => '2026-12-04' } as any,
      alerts as any,
    );
    c.ngOnInit();
    c.centerForm.patchValue({ name: 'Synthetic pending center', officeId: 1, submittedOnDate: day });
    return { c, service, router, alerts, request, day };
  }
  it('creates one pending center and returns to its filtered list with success feedback', () => {
    const { c, service, request, router, alerts, day } = centerFixture();
    c.submit();
    c.submit();
    expect(service.createCenter).toHaveBeenCalledTimes(1);
    expect(service.createCenter.calls.mostRecent().args[0].active).toBe(false);
    expect(c.centerForm.value.submittedOnDate).toBe(day);
    request.next({ resourceId: 123 });
    expect(alerts.alert).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/centers'], {
      queryParams: { name: 'Synthetic pending center' },
      state: { createdRecordName: 'Synthetic pending center' },
    });
  });
  it('does not report queued approval as creation even when a resource ID is returned', () => {
    const { c, request, router, alerts } = centerFixture();
    c.submit();
    request.next({ rollbackTransaction: true, resourceId: 123, commandId: 12 });
    expect(c.submitNotice).toContain('independent approval');
    expect(router.navigate).not.toHaveBeenCalled();
    expect(alerts.alert).not.toHaveBeenCalled();
  });
});

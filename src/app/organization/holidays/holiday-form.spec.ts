import { fakeAsync, tick } from '@angular/core/testing';
import { of, Subject, BehaviorSubject } from 'rxjs';
import { CreateHolidayComponent } from './create-holiday/create-holiday.component';
import { EditHolidayComponent } from './edit-holiday/edit-holiday.component';
import { ViewHolidaysComponent } from './view-holidays/view-holidays.component';
describe('Holiday administration forms', () => {
  let c: any, service: any, router: any, dialog: any, auth: any, settings: any, route: any;
  let grants: string[], close: Subject<any>, save: Subject<any>;
  const types = [
    { id: 1, value: 'Next repayment date' },
    { id: 2, value: 'Specified date' },
  ];
  const offices = [
    { id: 1, name: 'Head Office' },
    { id: 2, name: 'QA Branch' },
  ];
  const holiday = {
    id: 42,
    name: 'QA Holiday',
    description: 'Synthetic local holiday',
    fromDate: [2027, 1, 1],
    toDate: [2027, 1, 2],
    reschedulingType: 1,
    status: { id: 100, value: 'Pending for activation' },
  };
  beforeEach(() => {
    grants = ['CREATE_HOLIDAY', 'UPDATE_HOLIDAY', 'ACTIVATE_HOLIDAY', 'DELETE_HOLIDAY'];
    close = new Subject();
    save = new Subject();
    route = { data: new BehaviorSubject({ offices, holidayTemplate: types }), snapshot: { params: {} } };
    service = {
      createHoliday: jasmine.createSpy().and.returnValue(save),
      updateHoliday: jasmine.createSpy().and.returnValue(save),
      getHoliday: jasmine.createSpy().and.returnValue(of(holiday)),
      activateHoliday: jasmine.createSpy().and.returnValue(save),
      deleteHoliday: jasmine.createSpy().and.returnValue(save),
    };
    router = { navigate: jasmine.createSpy() };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => close, close: jasmine.createSpy() }) };
    auth = { getCredentials: () => ({ permissions: grants }) };
    settings = { language: { code: 'en' } };
    c = new CreateHolidayComponent(route, service, router, dialog, auth, settings);
    c.ngOnInit();
  });
  afterEach(() => c.ngOnDestroy());
  function fill() {
    c.draft = {
      name: ' QA Holiday ',
      description: ' Test ',
      fromDate: '2027-01-01',
      toDate: '2027-01-02',
      reschedulingType: 1,
      repaymentsRescheduledTo: '',
      officeIds: [1],
    };
  }
  function edit(data: any = holiday) {
    c.ngOnDestroy();
    route = {
      data: of({ holiday: data, holidayTemplate: types }),
      snapshot: { params: {} },
      parent: { snapshot: { params: { id: 42 } } },
    };
    c = new EditHolidayComponent(route, service, router, dialog, auth, settings);
    c.ngOnInit();
  }
  function view(data: any = holiday) {
    c.ngOnDestroy();
    route = { data: of({ holidays: data }), snapshot: { params: { id: 42 } } };
    c = new ViewHolidaysComponent(route, service, router, dialog, auth, settings);
    c.ngOnInit();
  }
  it('requires valid dates, name and at least one known office', () => {
    expect(c.valid).toBe(false);
    fill();
    expect(c.valid).toBe(true);
    c.draft.officeIds = [];
    expect(c.valid).toBe(false);
    c.draft.officeIds = [99];
    expect(c.valid).toBe(false);
  });
  it('sends numeric office objects, ISO dates and explicit locale', () => {
    fill();
    expect(c.payload()).toEqual({
      name: 'QA Holiday',
      description: 'Test',
      fromDate: '2027-01-01',
      toDate: '2027-01-02',
      reschedulingType: 1,
      offices: [{ officeId: 1 }],
      dateFormat: 'yyyy-MM-dd',
      locale: 'en',
    });
  });
  it('rejects blank names and fields longer than storage limits', () => {
    fill();
    c.draft.name = ' ';
    expect(c.valid).toBe(false);
    c.draft.name = 'x'.repeat(101);
    expect(c.valid).toBe(false);
    c.draft.name = 'QA';
    c.draft.description = 'x'.repeat(101);
    expect(c.valid).toBe(false);
  });
  it('permits future holidays and one-day ranges', () => {
    fill();
    c.draft.toDate = c.draft.fromDate;
    expect(c.valid).toBe(true);
  });
  it('rejects reversed and impossible dates', () => {
    fill();
    c.draft.toDate = '2026-12-31';
    expect(c.valid).toBe(false);
    c.draft.fromDate = '2027-02-30';
    expect(c.valid).toBe(false);
  });
  it('rejects unknown scheduling choices', () => {
    fill();
    c.draft.reschedulingType = 99;
    expect(c.valid).toBe(false);
  });
  it('requires a specific repayment date outside the holiday', () => {
    fill();
    c.draft.reschedulingType = 2;
    expect(c.valid).toBe(false);
    c.draft.repaymentsRescheduledTo = '2027-01-01';
    expect(c.valid).toBe(false);
    c.draft.repaymentsRescheduledTo = '2027-01-03';
    expect(c.valid).toBe(true);
  });
  it('enforces the thirty-day repayment window', () => {
    fill();
    c.draft.reschedulingType = 2;
    c.draft.repaymentsRescheduledTo = '2027-02-02';
    expect(c.valid).toBe(false);
    c.draft.repaymentsRescheduledTo = '2027-02-01';
    expect(c.valid).toBe(true);
  });
  it('omits a stale repayment date when next-date mode is chosen', () => {
    fill();
    c.draft.repaymentsRescheduledTo = '2027-01-03';
    expect(c.payload().repaymentsRescheduledTo).toBeUndefined();
  });
  it('searches offices by name or identifier and preserves hidden selections', () => {
    fill();
    c.officeSearch = 'Branch';
    expect(c.visibleOffices.map((o: { id: number }) => o.id)).toEqual([2]);
    expect(c.draft.officeIds).toEqual([1]);
    c.officeSearch = '2';
    expect(c.visibleOffices.length).toBe(1);
  });
  it('selects only the explicit office and deduplicates selections', () => {
    c.toggleOffice(1, true);
    c.toggleOffice(1, true);
    expect(c.draft.officeIds).toEqual([1]);
    c.toggleOffice(1, false);
    expect(c.draft.officeIds).toEqual([]);
  });
  it('rejects duplicate or malformed office metadata', () => {
    c.accept({
      offices: [
        { id: 1, name: 'A' },
        { id: 1, name: 'B' },
      ],
      holidayTemplate: types,
    });
    expect(c.loaded).toBe(false);
  });
  it('rejects malformed template choices', () => {
    c.accept({ offices, holidayTemplate: [{ id: 99, value: 'Unknown' }] });
    expect(c.loaded).toBe(false);
  });
  it('reads date arrays as exact calendar dates', () => {
    edit();
    expect(c.draft.fromDate).toBe('2027-01-01');
    expect(c.dirty).toBe(false);
  });
  it('requires the resolved holiday to match its route', () => {
    edit({ ...holiday, id: 43 });
    expect(c.loaded).toBe(false);
  });
  it('does not edit unknown statuses', () => {
    edit({ ...holiday, status: { id: 999, value: 'Unknown' } });
    expect(c.loaded).toBe(false);
  });
  it('updates only changed fields without resending office assignments', () => {
    edit();
    c.draft.name = 'Renamed';
    expect(c.payload()).toEqual({ name: 'Renamed' });
  });
  it('allows optional description clearing', () => {
    edit();
    c.draft.description = ' ';
    expect(c.payload()).toEqual({ description: '' });
  });
  it('formats changed dates instead of checking an unrelated closureDate', () => {
    edit();
    c.draft.fromDate = '2027-01-02';
    expect(c.payload()).toEqual({ fromDate: '2027-01-02', dateFormat: 'yyyy-MM-dd', locale: 'en' });
  });
  it('preserves active scheduling even if draft dates are changed', () => {
    edit({ ...holiday, status: { id: 300, value: 'Active' } });
    c.draft.name = 'Renamed';
    c.draft.fromDate = '2027-03-01';
    c.draft.reschedulingType = 2;
    expect(c.scheduleEditable).toBe(false);
    expect(c.payload()).toEqual({ name: 'Renamed' });
  });
  it('rejects save with read-only grants', () => {
    fill();
    grants = ['ALL_FUNCTIONS_READ'];
    c.review({});
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('does not review unchanged edits', () => {
    edit();
    c.review({});
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('discard restores the saved holiday', () => {
    edit();
    c.draft.name = 'Changed';
    c.discard();
    expect(c.draft.name).toBe('QA Holiday');
    expect(c.dirty).toBe(false);
  });
  it('dismissed review sends nothing', () => {
    fill();
    c.review({});
    close.next(false);
    expect(service.createHoliday).not.toHaveBeenCalled();
  });
  it('rechecks permissions before a write', () => {
    fill();
    c.review({});
    grants = [];
    close.next(true);
    expect(service.createHoliday).not.toHaveBeenCalled();
  });
  it('rechecks the reviewed draft', () => {
    fill();
    c.review({});
    c.draft.officeIds = [2];
    close.next(true);
    expect(service.createHoliday).not.toHaveBeenCalled();
  });
  it('rechecks record identity and status', () => {
    view();
    c.review({}, 'activate');
    c.holiday.status = { id: 300, value: 'Active' };
    close.next(true);
    expect(service.activateHoliday).not.toHaveBeenCalled();
  });
  it('blocks a second submission while pending', () => {
    fill();
    c.review({});
    close.next(true);
    c.review({});
    close.next(true);
    expect(service.createHoliday).toHaveBeenCalledTimes(1);
  });
  it('opens the saved holiday after confirmed create', () => {
    fill();
    c.review({});
    close.next(true);
    save.next({ resourceId: 99 });
    expect(router.navigate).toHaveBeenCalledWith(['/organization/holidays', 99]);
  });
  it('shows queued approval without claiming completion', () => {
    fill();
    c.review({});
    close.next(true);
    save.next({ commandId: 99 });
    expect(c.notice).toContain('approval');
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('retains rejected drafts', () => {
    fill();
    c.review({});
    close.next(true);
    save.error({ status: 400 });
    expect(c.uncertain).toBe(false);
    expect(c.draft.name).toBe(' QA Holiday ');
  });
  it('blocks retry after a lost response', () => {
    fill();
    c.review({});
    close.next(true);
    save.error({ status: 0 });
    expect(c.uncertain).toBe(true);
    c.review({});
    expect(service.createHoliday).toHaveBeenCalledTimes(1);
  });
  it('bounds a stalled save', fakeAsync(() => {
    fill();
    c.review({});
    close.next(true);
    tick(30001);
    expect(c.pending).toBe(false);
    expect(c.uncertain).toBe(true);
  }));
  it('offers activation only for pending holidays', () => {
    view();
    expect(c.canActivate).toBe(true);
    view({ ...holiday, status: { id: 300, value: 'Active' } });
    expect(c.canActivate).toBe(false);
  });
  it('requires the exact activation permission', () => {
    view();
    grants = ['UPDATE_HOLIDAY'];
    c.review({}, 'activate');
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('cancelled activation and deletion do not call the API', () => {
    view();
    c.review({}, 'activate');
    close.next(false);
    c.review({}, 'delete');
    close.next(false);
    expect(service.activateHoliday).not.toHaveBeenCalled();
    expect(service.deleteHoliday).not.toHaveBeenCalled();
  });
  it('refreshes after confirmed activation in the mocked workflow', () => {
    view();
    service.getHoliday.and.returnValue(of({ ...holiday, status: { id: 300, value: 'Active' } }));
    c.review({}, 'activate');
    close.next(true);
    save.next({ resourceId: 42 });
    expect(service.getHoliday).toHaveBeenCalledWith('42');
    expect(c.canActivate).toBe(false);
  });
  it('navigates away only after confirmed deletion', () => {
    view();
    c.review({}, 'delete');
    close.next(true);
    save.next({ resourceId: 42 });
    expect(service.deleteHoliday).toHaveBeenCalledWith('42');
    expect(router.navigate).toHaveBeenCalledWith(['/organization/holidays']);
  });
  it('does not mutate a deleted holiday', () => {
    view({ ...holiday, status: { id: 600, value: 'Deleted' } });
    expect(c.canSave).toBe(false);
    expect(c.canDelete).toBe(false);
    expect(c.canActivate).toBe(false);
  });
  it('does not overwrite a dirty draft on refresh', () => {
    edit();
    c.draft.name = 'Changed';
    c.refresh();
    expect(service.getHoliday).not.toHaveBeenCalled();
  });
  it('teardown cancels pending review callbacks', () => {
    fill();
    c.review({});
    c.ngOnDestroy();
    close.next(true);
    expect(service.createHoliday).not.toHaveBeenCalled();
  });
});

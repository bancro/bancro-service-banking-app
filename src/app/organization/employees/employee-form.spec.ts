import { fakeAsync, tick } from '@angular/core/testing';
import { of, Subject, BehaviorSubject } from 'rxjs';
import { CreateEmployeeComponent } from './create-employee/create-employee.component';
import { EditEmployeeComponent } from './edit-employee/edit-employee.component';
import { ViewEmployeeComponent } from './view-employee/view-employee.component';

describe('Employee administration forms', () => {
  let c: any, service: any, router: any, dialog: any, settings: any, auth: any, guide: any, route: any;
  let grants: string[], close: Subject<any>, save: Subject<any>;
  const employee = {
    id: 42,
    firstname: 'QA',
    lastname: 'Employee',
    displayName: 'Employee, QA',
    officeId: 1,
    officeName: 'Head Office',
    joiningDate: [2026, 1, 2],
    mobileNo: '0000000000',
    isLoanOfficer: false,
    isActive: true,
    allowedOffices: [
      { id: 1, name: 'Head Office' },
      { id: 2, name: 'QA Branch' },
    ],
  };
  beforeEach(() => {
    grants = ['CREATE_STAFF', 'UPDATE_STAFF'];
    close = new Subject();
    save = new Subject();
    route = { data: new BehaviorSubject({ offices: employee.allowedOffices }), snapshot: { params: {} } };
    service = {
      getEmployee: jasmine.createSpy().and.returnValue(of(employee)),
      createEmployee: jasmine.createSpy().and.returnValue(save),
      updateEmployee: jasmine.createSpy().and.returnValue(save),
    };
    router = { navigate: jasmine.createSpy() };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => close, close: jasmine.createSpy() }) };
    settings = { businessDate: new Date(2026, 11, 7), language: { code: 'en' } };
    auth = { getCredentials: () => ({ permissions: grants }) };
    guide = {};
    c = new CreateEmployeeComponent(route, service, router, dialog, auth, settings, guide);
    c.ngOnInit();
  });
  afterEach(() => c.ngOnDestroy());
  function fill() {
    c.draft = {
      firstname: ' QA ',
      lastname: ' Employee ',
      officeId: 1,
      joiningDate: '2026-01-02',
      mobileNo: ' 0000000000 ',
      isLoanOfficer: false,
      isActive: true,
    };
  }
  function edit(data: any = employee) {
    c.ngOnDestroy();
    route = {
      data: new BehaviorSubject({ employee: data }),
      snapshot: { params: {} },
      parent: { snapshot: { params: { id: 42 } } },
    };
    c = new EditEmployeeComponent(route, service, router, dialog, auth, settings, guide);
    c.ngOnInit();
    return c;
  }
  it('requires names, date and a known office', () => {
    expect(c.valid).toBe(false);
    fill();
    expect(c.valid).toBe(true);
    c.draft.officeId = 999;
    expect(c.valid).toBe(false);
  });
  it('trims the request without mutating the draft', () => {
    fill();
    expect(c.payload()).toEqual({
      firstname: 'QA',
      lastname: 'Employee',
      officeId: 1,
      joiningDate: '2026-01-02',
      mobileNo: '0000000000',
      isLoanOfficer: false,
      isActive: true,
      dateFormat: 'yyyy-MM-dd',
      locale: 'en',
    });
    expect(c.draft.firstname).toBe(' QA ');
  });
  it('supports international names instead of an ASCII-only prefix rule', () => {
    fill();
    c.draft.firstname = 'Ọlá';
    c.draft.lastname = '李';
    expect(c.valid).toBe(true);
  });
  it('rejects blank names', () => {
    fill();
    c.draft.firstname = '  ';
    expect(c.valid).toBe(false);
    c.draft.firstname = 'QA';
    c.draft.lastname = ' ';
    expect(c.valid).toBe(false);
  });
  it('enforces all server text limits', () => {
    fill();
    for (const key of ['firstname', 'lastname', 'mobileNo']) {
      const old = c.draft[key];
      c.draft[key] = 'a'.repeat(51);
      expect(c.valid).toBe(false);
      c.draft[key] = old;
    }
    expect(c.valid).toBe(true);
  });
  it('rejects invalid and future dates', () => {
    fill();
    for (const date of ['2026-02-30', '2026-12-08', 'not-a-date']) {
      c.draft.joiningDate = date;
      expect(c.valid).toBe(false);
    }
  });
  it('accepts valid leap dates and historical employees', () => {
    fill();
    c.draft.joiningDate = '1996-02-29';
    expect(c.valid).toBe(true);
  });
  it('requires a valid business date', () => {
    fill();
    settings.businessDate = new Date('invalid');
    expect(c.valid).toBe(false);
  });
  it('rejects malformed office choices', () => {
    c.accept([{ id: '1', name: 'Wrong' }]);
    expect(c.loaded).toBe(false);
  });
  it('rejects duplicate office choices', () => {
    c.accept([
      { id: 1, name: 'One' },
      { id: 1, name: 'Duplicate' },
    ]);
    expect(c.loaded).toBe(false);
  });
  it('loads date arrays without timezone parsing', () => {
    edit();
    expect(c.draft.joiningDate).toBe('2026-01-02');
    expect(c.dirty).toBe(false);
    expect(c.valid).toBe(true);
  });
  it('requires matching route identity', () => {
    edit({ ...employee, id: 43 });
    expect(c.loaded).toBe(false);
  });
  it('rejects malformed employee identity', () => {
    edit({ ...employee, firstname: null });
    expect(c.loaded).toBe(false);
  });
  it('preserves absent legacy dates for display and requires one before editing', () => {
    edit({ ...employee, joiningDate: undefined });
    expect(c.loaded).toBe(true);
    expect(c.valid).toBe(false);
  });
  it('sends only changed fields and preserves false booleans', () => {
    edit();
    c.draft.isActive = false;
    expect(c.payload()).toEqual({ isActive: false });
  });
  it('allows clearing an optional mobile number', () => {
    edit();
    c.draft.mobileNo = ' ';
    expect(c.payload()).toEqual({ mobileNo: '' });
  });
  it('adds date format and locale only when changing the date', () => {
    edit();
    c.draft.joiningDate = '2026-02-01';
    expect(c.payload()).toEqual({ joiningDate: '2026-02-01', dateFormat: 'yyyy-MM-dd', locale: 'en' });
  });
  it('does not permit read grants to save', () => {
    fill();
    grants = ['ALL_FUNCTIONS_READ'];
    c.review({});
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('distinguishes create and edit permissions', () => {
    edit();
    c.draft.lastname = 'Changed';
    grants = ['CREATE_STAFF'];
    c.review({});
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('does not review an unchanged edit', () => {
    edit();
    c.review({});
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('discard restores the saved profile', () => {
    edit();
    c.draft.lastname = 'Changed';
    c.discard();
    expect(c.draft.lastname).toBe('Employee');
    expect(c.dirty).toBe(false);
  });
  it('dismissed review sends nothing', () => {
    fill();
    c.review({});
    close.next(false);
    expect(service.createEmployee).not.toHaveBeenCalled();
  });
  it('rechecks permission after review', () => {
    fill();
    c.review({});
    grants = [];
    close.next(true);
    expect(service.createEmployee).not.toHaveBeenCalled();
  });
  it('rechecks reviewed draft after review', () => {
    fill();
    c.review({});
    c.draft.isLoanOfficer = true;
    close.next(true);
    expect(service.createEmployee).not.toHaveBeenCalled();
  });
  it('rechecks office options after review', () => {
    fill();
    c.review({});
    c.offices = [];
    close.next(true);
    expect(service.createEmployee).not.toHaveBeenCalled();
  });
  it('rechecks route record identity after review', () => {
    edit();
    c.draft.lastname = 'Changed';
    c.review({});
    c.id = 43;
    close.next(true);
    expect(service.updateEmployee).not.toHaveBeenCalled();
  });
  it('blocks duplicate submissions while pending', () => {
    fill();
    c.review({});
    close.next(true);
    c.review({});
    close.next(true);
    expect(service.createEmployee).toHaveBeenCalledTimes(1);
    expect(c.pending).toBe(true);
  });
  it('targets the reviewed employee for update', () => {
    edit();
    c.draft.lastname = 'Changed';
    c.review({});
    close.next(true);
    expect(service.updateEmployee).toHaveBeenCalledWith('42', { lastname: 'Changed' });
  });
  it('opens the saved profile after a confirmed result', () => {
    fill();
    c.review({});
    close.next(true);
    save.next({ resourceId: 99 });
    expect(router.navigate).toHaveBeenCalledWith(['/organization/employees', 99]);
  });
  it('shows queued approval without claiming a save', () => {
    fill();
    c.review({});
    close.next(true);
    save.next({ commandId: 99 });
    expect(c.notice).toContain('approval');
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('retains a rejected draft', () => {
    fill();
    c.review({});
    close.next(true);
    save.error({ status: 400 });
    expect(c.uncertain).toBe(false);
    expect(c.draft.firstname).toBe(' QA ');
    expect(c.pending).toBe(false);
  });
  it('blocks retry when the result is unknown', () => {
    fill();
    c.review({});
    close.next(true);
    save.error({ status: 0 });
    expect(c.uncertain).toBe(true);
    c.review({});
    expect(service.createEmployee).toHaveBeenCalledTimes(1);
  });
  it('bounds a stalled save', fakeAsync(() => {
    fill();
    c.review({});
    close.next(true);
    tick(30001);
    expect(c.pending).toBe(false);
    expect(c.uncertain).toBe(true);
  }));
  it('preserves a dirty draft when refresh is requested', () => {
    edit();
    c.draft.lastname = 'Changed';
    c.refresh();
    expect(service.getEmployee).not.toHaveBeenCalled();
  });
  it('reads back after an uncertain update', () => {
    edit();
    c.uncertain = true;
    c.refresh();
    expect(service.getEmployee).toHaveBeenCalledWith('42', true);
    expect(c.uncertain).toBe(false);
  });
  it('continues guided setup only without unsaved changes', () => {
    fill();
    c.continueSetup();
    expect(router.navigate).not.toHaveBeenCalled();
    c.discard();
    c.continueSetup();
    expect(guide.showDefineWorkingDays).toBe(true);
  });
  it('renders view identity while preserving attached custom forms', () => {
    c.ngOnDestroy();
    route = { data: of({ employee }), snapshot: { params: { id: 42 } } };
    c = new ViewEmployeeComponent(route, service, router, dialog, auth, settings, guide);
    c.ngOnInit();
    expect(c.title).toBe('Employee, QA');
    expect(c.employee.id).toBe(42);
    c.edit();
    expect(router.navigate).toHaveBeenCalledWith(['/organization/employees', 42, 'edit']);
  });
  it('does not submit after teardown', () => {
    fill();
    c.review({});
    c.ngOnDestroy();
    close.next(true);
    expect(service.createEmployee).not.toHaveBeenCalled();
  });
});

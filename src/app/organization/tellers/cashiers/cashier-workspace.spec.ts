import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { of, Subject } from 'rxjs';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { OrganizationService } from '../../organization.service';
import { CreateCashierComponent } from './create-cashier/create-cashier.component';
import { CashierWorkspaceDirective } from './cashier-workspace.directive';
import { template, assignment } from './cashier-test-data';
class TestWorkspace extends CashierWorkspaceDirective {}
describe('Cashier assignment workflow', () => {
  let c: TestWorkspace;
  let service: any;
  let dialog: any;
  let router: any;
  let close: Subject<any>;
  let response: Subject<any>;
  let grants: string[];
  let data: any;
  beforeEach(() => {
    close = new Subject();
    response = new Subject();
    grants = ['ALLOCATECASHIER_TELLER', 'UPDATECASHIERALLOCATION_TELLER', 'DELETECASHIERALLOCATION_TELLER'];
    data = {
      cashierTemplate: JSON.parse(JSON.stringify(template)),
      cashier: JSON.parse(JSON.stringify(assignment)),
      cashiersData: { ...template, cashiers: [{ ...assignment }] },
    };
    service = {
      createCashier: jasmine.createSpy().and.returnValue(response),
      updateCashier: jasmine.createSpy().and.returnValue(response),
      deleteCashier: jasmine.createSpy().and.returnValue(response),
    };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => close }) };
    router = {
      url: '/organization/tellers/2/cashiers/create',
      navigate: jasmine.createSpy().and.returnValue(Promise.resolve(true)),
    };
    c = new TestWorkspace({ data: of(data) } as any, service, router, dialog, {
      getCredentials: () => ({ permissions: grants }),
    } as any);
    c.mode = 'create';
    c.ngOnInit();
  });
  afterEach(() => c.ngOnDestroy());
  function draft() {
    Object.assign(c.draft, {
      staffId: 3,
      startDate: '2026-12-07',
      endDate: '2026-12-31',
      description: 'Local assignment',
    });
  }
  function edit() {
    c.mode = 'edit';
    router.url = '/organization/tellers/2/cashiers/7/edit';
    c.accept(data);
  }
  function view() {
    c.mode = 'view';
    router.url = '/organization/tellers/2/cashiers/7';
    c.accept(data);
  }
  function confirm() {
    c.reviewSave(null);
    close.next(true);
    close.complete();
  }
  it('uses matching template office when the API omits it', () => {
    delete data.cashier.officeName;
    view();
    expect(c.officeName).toBe('Head Office');
  });
  it('does not use another teller template office', () => {
    delete data.cashier.officeName;
    data.cashierTemplate.tellerId = 99;
    view();
    expect(c.officeName).toBe('');
  });
  it('locks an edit response that identifies a different cashier', () => {
    edit();
    c.draft.description = 'Reviewed update';
    confirm();
    response.next({ resourceId: 2, subResourceId: 99 });
    expect(c.uncertain).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('defaults to full day without missing hidden hours', () => {
    draft();
    expect(c.valid).toBe(true);
    expect(c.payload().hourStartTime).toBeUndefined();
  });
  it('maps part-day clocks to integer API fields', () => {
    draft();
    Object.assign(c.draft, { isFullDay: false, startTime: '09:05', endTime: '17:30' });
    expect(c.valid).toBe(true);
    expect(c.payload()).toEqual({
      staffId: 3,
      description: 'Local assignment',
      startDate: '2026-12-07',
      endDate: '2026-12-31',
      isFullDay: false,
      dateFormat: 'yyyy-MM-dd',
      locale: 'en',
      hourStartTime: 9,
      minStartTime: 5,
      hourEndTime: 17,
      minEndTime: 30,
    });
  });
  it('requires an office-template staff option at creation', () => {
    draft();
    c.draft.staffId = 99;
    expect(c.valid).toBe(false);
    c.reviewSave(null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('rejects missing required dates and impossible calendar dates', () => {
    draft();
    c.draft.startDate = '';
    expect(c.valid).toBe(false);
    c.draft.startDate = '2026-02-30';
    expect(c.valid).toBe(false);
  });
  it('rejects reversed dates but allows a single-day assignment', () => {
    draft();
    c.draft.endDate = '2026-12-06';
    expect(c.valid).toBe(false);
    c.draft.endDate = '2026-12-07';
    expect(c.valid).toBe(true);
  });
  it('enforces the 100-character backend note limit', () => {
    draft();
    c.draft.description = 'x'.repeat(101);
    expect(c.valid).toBe(false);
  });
  ['', '25:00', '09:60', '9:05'].forEach((value) =>
    it('rejects missing or invalid part-day clock ' + value, () => {
      draft();
      c.draft.isFullDay = false;
      c.draft.startTime = value;
      c.draft.endTime = '17:00';
      expect(c.valid).toBe(false);
    }),
  );
  it('rejects reversed and equal daily hours', () => {
    draft();
    Object.assign(c.draft, { isFullDay: false, startTime: '17:00', endTime: '09:00' });
    expect(c.valid).toBe(false);
    c.draft.endTime = '17:00';
    expect(c.valid).toBe(false);
  });
  it('does not mutate resolved data and pads legacy clock values', () => {
    edit();
    expect(c.draft.startDate).toBe('2026-12-07');
    expect(c.draft.startTime).toBe('09:05');
    c.draft.description = 'changed';
    expect(data.cashier.description).toBe('Local assignment');
  });
  it('preserves an edited staff member omitted from current staff options', () => {
    data.cashierTemplate.staffOptions = [];
    edit();
    expect(c.valid).toBe(true);
    expect(c.chosenStaff).toBe('Local QA Cashier');
    c.draft.staffId = 8;
    expect(c.valid).toBe(false);
  });
  it('restores all original values when edits are discarded', () => {
    edit();
    c.draft.description = 'changed';
    c.draft.isFullDay = true;
    c.discard();
    expect(c.draft.description).toBe('Local assignment');
    expect(c.draft.isFullDay).toBe(false);
    expect(c.dirty).toBe(false);
  });
  it('blocks unchanged edits', () => {
    edit();
    c.reviewSave(null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  [
    null,
    {},
    { cashierTemplate: { ...template, staffOptions: null } },
    { cashierTemplate: { ...template, staffOptions: [null] } },
  ].forEach((value, index) =>
    it('fails closed on missing template ' + index, () => {
      c.accept(value);
      expect(c.loaded).toBe(false);
      expect(c.valid).toBe(false);
    }),
  );
  it('rejects an assignment belonging to a different route teller', () => {
    data.cashier.tellerId = 9;
    view();
    expect(c.loaded).toBe(false);
  });
  it('rejects an edit template belonging to another teller', () => {
    data.cashierTemplate.tellerId = 9;
    edit();
    expect(c.loaded).toBe(false);
  });
  it('rejects a resolved cashier that differs from the route identity', () => {
    data.cashier.id = 9;
    view();
    expect(c.loaded).toBe(false);
  });
  it('uses exact create/update/delete permission identifiers', () => {
    draft();
    grants = ['UPDATE_CASHIER', 'CREATE_CASHIERS_FOR_TELLER', 'DELETECASHIER_TELLER'];
    expect(c.canCreate).toBe(false);
    expect(c.canEdit).toBe(false);
    expect(c.canDelete).toBe(false);
    c.reviewSave(null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  [false, undefined, null].forEach((value, index) =>
    it('dismissal preserves draft and never saves ' + index, () => {
      draft();
      c.reviewSave(null);
      close.next(value);
      close.complete();
      expect(service.createCashier).not.toHaveBeenCalled();
      expect(c.draft.staffId).toBe(3);
      expect(c.reviewing).toBe(false);
    }),
  );
  it('prevents duplicate reviews and submissions', () => {
    draft();
    c.reviewSave(null);
    c.reviewSave(null);
    expect(dialog.open).toHaveBeenCalledTimes(1);
    close.next(true);
    close.complete();
    c.reviewSave(null);
    expect(service.createCashier).toHaveBeenCalledTimes(1);
  });
  it('rechecks access after review', () => {
    draft();
    c.reviewSave(null);
    grants = [];
    close.next(true);
    close.complete();
    expect(service.createCashier).not.toHaveBeenCalled();
    expect(c.error).toContain('access changed');
  });
  it('rechecks the draft after review', () => {
    draft();
    c.reviewSave(null);
    c.draft.description = 'changed';
    close.next(true);
    close.complete();
    expect(service.createCashier).not.toHaveBeenCalled();
  });
  it('rechecks teller and cashier identity after review', () => {
    draft();
    c.reviewSave(null);
    c.tellerId = 9;
    close.next(true);
    close.complete();
    expect(service.createCashier).not.toHaveBeenCalled();
  });
  it('navigates using subResourceId rather than the teller resourceId', () => {
    draft();
    confirm();
    response.next({ resourceId: 2, subResourceId: 17 });
    response.complete();
    expect(router.navigate).toHaveBeenCalledWith(['/organization/tellers', 2, 'cashiers', 17]);
  });
  it('updates the retained staff and exact cashier route', () => {
    edit();
    c.draft.description = 'Changed';
    confirm();
    expect(service.updateCashier).toHaveBeenCalledWith(
      '2',
      '7',
      jasmine.objectContaining({ staffId: 3, hourStartTime: 9, minStartTime: 5 }),
    );
  });
  it('verifies the actual assignment when creation returns only a resourceId', () => {
    draft();
    service.getCashiers = jasmine
      .createSpy()
      .and.returnValue(of({ tellerId: 2, cashiers: [{ ...assignment, isFullDay: true }] }));
    confirm();
    response.next({ resourceId: 2 });
    response.complete();
    expect(service.getCashiers).toHaveBeenCalledWith('2');
    expect(router.navigate).toHaveBeenCalledWith(['/organization/tellers', 2, 'cashiers', 7]);
    expect(c.notice).toContain('verified');
  });
  it('does not navigate to an unverified creation result', () => {
    draft();
    service.getCashiers = jasmine.createSpy().and.returnValue(of({ tellerId: 2, cashiers: [] }));
    confirm();
    response.next({ resourceId: 2 });
    response.complete();
    expect(c.uncertain).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
    expect(c.error).toContain('could not be verified');
  });
  it('rejects mismatching values during creation readback', () => {
    draft();
    service.getCashiers = jasmine
      .createSpy()
      .and.returnValue(of({ tellerId: 2, cashiers: [{ ...assignment, isFullDay: true, staffId: 99 }] }));
    confirm();
    response.next({ resourceId: 2 });
    response.complete();
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('recognizes queued approval without claiming completed creation', () => {
    draft();
    confirm();
    response.next({ commandId: 9 });
    response.complete();
    expect(c.notice).toContain('maker-checker');
    expect(router.navigate).not.toHaveBeenCalled();
    expect(c.locked).toBe(true);
  });
  it('locks unexpected save identities', () => {
    draft();
    confirm();
    response.next({ resourceId: 99, subResourceId: 17 });
    response.complete();
    expect(c.uncertain).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('reports explicit rejection and unlocks correction', () => {
    draft();
    confirm();
    response.error({ status: 400 });
    expect(c.saving).toBe(false);
    expect(c.uncertain).toBe(false);
    expect(c.error).toContain('rejected');
  });
  it('locks uncertain transport failures', () => {
    draft();
    confirm();
    response.error({ status: 0 });
    expect(c.uncertain).toBe(true);
    expect(c.notice).toBe('');
  });
  it('locks an uncertain timed-out save', fakeAsync(() => {
    draft();
    confirm();
    tick(30001);
    expect(c.uncertain).toBe(true);
    expect(c.saving).toBe(false);
  }));
  it('keeps assignment when removal popup is dismissed', () => {
    view();
    c.remove(null);
    close.next(undefined);
    close.complete();
    expect(service.deleteCashier).not.toHaveBeenCalled();
  });
  it('rechecks removal access and identity', () => {
    view();
    c.remove(null);
    grants = [];
    close.next(true);
    close.complete();
    expect(service.deleteCashier).not.toHaveBeenCalled();
  });
  it('uses the deletion response cashier resource ID', () => {
    view();
    c.remove(null);
    close.next(true);
    close.complete();
    response.next({ resourceId: 7 });
    response.complete();
    expect(service.deleteCashier).toHaveBeenCalledWith('2', '7');
    expect(router.navigate).toHaveBeenCalledWith(['/organization/tellers', 2, 'cashiers']);
  });
  it('does not claim deletion for an unexpected record ID', () => {
    view();
    c.remove(null);
    close.next(true);
    close.complete();
    response.next({ resourceId: 9 });
    response.complete();
    expect(c.uncertain).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('filters and paginates all resolved assignments without changing source order', () => {
    c.mode = 'directory';
    router.url = '/organization/tellers/2/cashiers';
    data.cashiersData.cashiers = Array.from({ length: 12 }, (_, i) => ({
      ...assignment,
      id: i + 1,
      staffName: 'Staff ' + String(i).padStart(2, '0'),
    }));
    c.accept(data);
    expect(c.visibleRows.length).toBe(10);
    c.changePage(1);
    expect(c.visibleRows.length).toBe(2);
    c.text = 'Staff 11';
    c.page = 0;
    expect(c.filtered.length).toBe(1);
    c.text = '';
    c.sort();
    expect(c.visibleRows[0].staffName).toBe('Staff 11');
    expect(data.cashiersData.cashiers[0].staffName).toBe('Staff 00');
  });
  it('rejects wrong-teller directory rows and malformed directories', () => {
    c.mode = 'directory';
    data.cashiersData.cashiers = [{ ...assignment, tellerId: 9 }];
    c.accept(data);
    expect(c.loaded).toBe(false);
  });
  it('does not submit a late review result after leaving the page', () => {
    draft();
    c.reviewSave(null);
    c.ngOnDestroy();
    close.next(true);
    expect(service.createCashier).not.toHaveBeenCalled();
  });
});
describe('Cashier assignment review popup', () => {
  let fixture: ComponentFixture<CreateCashierComponent>;
  let mutation: any;
  beforeEach(async () => {
    mutation = jasmine.createSpy().and.returnValue(of({ resourceId: 2, subResourceId: 7 }));
    await TestBed.configureTestingModule({
      declarations: [CreateCashierComponent],
      providers: [
        { provide: ActivatedRoute, useValue: { data: of({ cashierTemplate: template }) } },
        { provide: OrganizationService, useValue: { createCashier: mutation } },
        {
          provide: AuthenticationService,
          useValue: { getCredentials: () => ({ permissions: ['ALLOCATECASHIER_TELLER'] }) },
        },
        { provide: SettingsService, useValue: { language: { code: 'en' }, decimals: 2, dateFormat: 'dd MMMM yyyy' } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(CreateCashierComponent);
    fixture.detectChanges();
  });
  afterEach(() => TestBed.inject(MatDialog).closeAll());
  it('renders native time controls and reviews the selected hours', fakeAsync(() => {
    const c = fixture.componentInstance;
    Object.assign(c.draft, {
      staffId: 3,
      startDate: '2026-12-07',
      endDate: '2026-12-31',
      isFullDay: false,
      startTime: '09:05',
      endTime: '17:30',
    });
    fixture.detectChanges();
    tick();
    expect(fixture.nativeElement.querySelectorAll('input[type="time"]').length).toBe(2);
    const review: HTMLButtonElement = Array.from(
      fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
    ).find((x) => x.textContent.includes('Review assignment'));
    review.click();
    fixture.detectChanges();
    tick();
    const dialog: HTMLElement = document.querySelector('[role="dialog"]');
    expect(dialog.textContent).toContain('Local QA Cashier');
    expect(dialog.textContent).toContain('09:05 – 17:30');
    const keep: HTMLButtonElement = Array.from(dialog.querySelectorAll('button')).find((x) =>
      x.textContent.includes('Keep editing'),
    );
    keep.click();
    flush();
    expect(mutation).not.toHaveBeenCalled();
    expect(c.draft.startTime).toBe('09:05');
  }));
});

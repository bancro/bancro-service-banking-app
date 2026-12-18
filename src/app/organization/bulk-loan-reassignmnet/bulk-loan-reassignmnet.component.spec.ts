import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { Subject, of, throwError } from 'rxjs';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { OrganizationService } from '../organization.service';
import { BulkLoanReassignmnetComponent } from './bulk-loan-reassignmnet.component';
const offices = [
  { id: 1, name: 'Local office' },
  { id: 2, name: 'Other office' },
];
const officers = [
  { id: 3, displayName: 'Source officer' },
  { id: 4, displayName: 'Receiving officer' },
  { id: 5, displayName: 'Other officer' },
];
const summary = {
  accountSummaryCollection: {
    clients: [{ displayName: 'Synthetic client', loans: [{ id: 11, accountNo: 'QA11', productName: 'Test loan' }] }],
    groups: [{ name: 'Synthetic group', loans: [{ id: 12, accountNo: 'QA12', productName: 'Group loan' }] }],
  },
};
describe('Bulk loan reassignment workflow', () => {
  let c: BulkLoanReassignmnetComponent;
  let service: any;
  let dialog: any;
  let closed: Subject<any>;
  let result: Subject<any>;
  let grants: string[];
  beforeEach(() => {
    closed = new Subject();
    result = new Subject();
    grants = ['READ_LOAN', 'BULKREASSIGN_LOAN'];
    service = {
      getOfficeTemplate: jasmine.createSpy().and.returnValue(of({ loanOfficerOptions: officers })),
      getOfficerTemplate: jasmine.createSpy().and.returnValue(of(summary)),
      createLoanReassignment: jasmine.createSpy().and.returnValue(result),
    };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => closed }) };
    c = new BulkLoanReassignmnetComponent(
      { data: of({ offices }) } as any,
      service,
      { businessDate: new Date(2026, 11, 3) } as any,
      { getCredentials: () => ({ permissions: grants }) } as any,
      dialog,
    );
    c.ngOnInit();
  });
  afterEach(() => c.ngOnDestroy());
  function ready(): void {
    c.officeId = 1;
    c.officeChanged();
    c.fromOfficerId = 3;
    c.officerChanged();
    c.toOfficerId = 4;
    c.selectVisible(true);
  }
  it('defaults to business date rather than workstation date', () => {
    expect(c.assignmentDate).toBe('2026-12-03');
  });
  it('blocks submitting without selected accounts', () => {
    ready();
    c.selected.clear();
    expect(c.valid).toBe(false);
    c.review(null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('loads office options and clears previous selection', () => {
    ready();
    c.officeId = 2;
    c.officeChanged();
    expect(c.selected.size).toBe(0);
    expect(c.toOfficerId).toBeNull();
    expect(c.rows).toEqual([]);
    expect(service.getOfficeTemplate).toHaveBeenCalledWith('2');
  });
  it('clears account selection and destination when source officer changes', () => {
    ready();
    c.fromOfficerId = 5;
    c.officerChanged();
    expect(c.selected.size).toBe(0);
    expect(c.toOfficerId).toBeNull();
  });
  it('flattens both client and group loans', () => {
    ready();
    expect(c.rows.map((x) => x.kind)).toEqual(['Client', 'Group']);
    expect(c.payload().loans).toEqual([11, 12]);
  });
  it('deduplicates jointly represented loans', () => {
    service.getOfficerTemplate.and.returnValue(
      of({
        accountSummaryCollection: {
          clients: summary.accountSummaryCollection.clients,
          groups: [{ name: 'Joint group', loans: [{ id: 11 }] }],
        },
      }),
    );
    ready();
    expect(c.rows.length).toBe(1);
  });
  it('excludes the source officer from destinations', () => {
    ready();
    expect(c.destinations.map((x) => x.id)).toEqual([4, 5]);
    c.toOfficerId = 3;
    expect(c.valid).toBe(false);
  });
  it('rejects unknown destination', () => {
    ready();
    c.toOfficerId = 999;
    expect(c.valid).toBe(false);
  });
  it('rejects unknown source', () => {
    ready();
    c.fromOfficerId = 999;
    c.officerChanged();
    expect(c.rows).toEqual([]);
    expect(service.getOfficerTemplate.calls.count()).toBe(1);
  });
  it('rejects unknown office', () => {
    c.officeId = 999;
    c.officeChanged();
    expect(service.getOfficeTemplate).not.toHaveBeenCalled();
  });
  it('includes group checkbox selection exactly once', () => {
    ready();
    c.selected.clear();
    c.toggle(c.rows[1], true);
    c.toggle(c.rows[1], true);
    expect(c.payload().loans).toEqual([12]);
  });
  it('deselecting an unknown loan cannot remove another selection', () => {
    ready();
    c.toggle({ id: 999 } as any, false);
    expect(c.payload().loans).toEqual([11, 12]);
  });
  it('keeps selections across account filters', () => {
    ready();
    c.query = 'group';
    expect(c.visibleRows.length).toBe(1);
    expect(c.selected.size).toBe(2);
  });
  it('selects only the visible filtered accounts', () => {
    ready();
    c.selected.clear();
    c.query = 'group';
    c.selectVisible(true);
    expect(c.payload().loans).toEqual([12]);
  });
  it('supports bounded local paging', () => {
    ready();
    c.pageSize = 1;
    c.setPage(1);
    expect(c.visibleRows[0].id).toBe(12);
    c.setPage(2);
    expect(c.page).toBe(1);
    c.setPage(-1);
    expect(c.page).toBe(1);
  });
  it('rejects future assignment dates', () => {
    ready();
    c.assignmentDate = '2026-12-04';
    expect(c.valid).toBe(false);
  });
  it('rejects impossible dates', () => {
    ready();
    c.assignmentDate = '2026-02-30';
    expect(c.valid).toBe(false);
  });
  it('rejects blank assignment dates', () => {
    ready();
    c.assignmentDate = '';
    expect(c.valid).toBe(false);
  });
  it('blocks writes when business date unavailable', () => {
    ready();
    c.maxDate = '';
    expect(c.valid).toBe(false);
  });
  it('rejects selected IDs outside the loaded set', () => {
    ready();
    c.selected.add(999);
    expect(c.valid).toBe(false);
  });
  it('requires read and write permissions', () => {
    ready();
    grants = ['READ_LOAN'];
    expect(c.valid).toBe(false);
    c.review(null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('does not load offices without read permission', () => {
    grants = [];
    c.officeId = 1;
    c.officeChanged();
    expect(service.getOfficeTemplate).not.toHaveBeenCalled();
  });
  it('allows administrator permissions', () => {
    ready();
    grants = ['ALL_FUNCTIONS'];
    expect(c.valid).toBe(true);
  });
  it('ignores stale office responses', () => {
    const first = new Subject<any>();
    service.getOfficeTemplate.and.returnValue(first);
    c.officeId = 1;
    c.officeChanged();
    service.getOfficeTemplate.and.returnValue(of({ loanOfficerOptions: [officers[2]] }));
    c.officeId = 2;
    c.officeChanged();
    first.next({ loanOfficerOptions: officers });
    first.complete();
    expect(c.officers).toEqual([officers[2]]);
    expect(c.loading).toBe(false);
  });
  it('ignores stale source-officer responses', () => {
    ready();
    const old = new Subject<any>();
    service.getOfficerTemplate.and.returnValue(old);
    c.officerChanged();
    service.getOfficerTemplate.and.returnValue(of({ accountSummaryCollection: { clients: [], groups: [] } }));
    c.fromOfficerId = 5;
    c.officerChanged();
    old.next(summary);
    old.complete();
    expect(c.rows).toEqual([]);
  });
  it('ignores read results when permission revoked', () => {
    const deferred = new Subject<any>();
    service.getOfficeTemplate.and.returnValue(deferred);
    c.officeId = 1;
    c.officeChanged();
    grants = [];
    deferred.next({ loanOfficerOptions: officers });
    expect(c.officers).toEqual([]);
  });
  it('shows an error for malformed office options', () => {
    service.getOfficeTemplate.and.returnValue(of({}));
    c.officeId = 1;
    c.officeChanged();
    expect(c.error).toContain('could not be read');
  });
  it('shows an error for malformed account summary', () => {
    service.getOfficerTemplate.and.returnValue(of({ accountSummaryCollection: { clients: [null], groups: [] } }));
    ready();
    expect(c.loadedLoans).toBe(false);
    expect(c.error).toContain('could not be read');
  });
  it('recovers a failed read without stale rows', () => {
    ready();
    service.getOfficerTemplate.and.returnValue(throwError(() => ({ status: 503 })));
    c.officerChanged();
    expect(c.rows).toEqual([]);
    expect(c.loading).toBe(false);
    expect(c.error).toContain('could not be loaded');
  });
  it('times out reads', fakeAsync(() => {
    service.getOfficeTemplate.and.returnValue(new Subject());
    c.officeId = 1;
    c.officeChanged();
    tick(30001);
    expect(c.loading).toBe(false);
    expect(c.error).toContain('could not be loaded');
  }));
  it('does not submit when review is dismissed', () => {
    ready();
    c.review(null);
    closed.next(undefined);
    expect(service.createLoanReassignment).not.toHaveBeenCalled();
    expect(c.confirming).toBe(false);
  });
  it('sends the reviewed IDs and ISO date after confirmation', () => {
    ready();
    c.review(null);
    closed.next(true);
    expect(service.createLoanReassignment).toHaveBeenCalledWith({
      assignmentDate: '2026-12-03',
      fromLoanOfficerId: 3,
      toLoanOfficerId: 4,
      loans: [11, 12],
      dateFormat: 'yyyy-MM-dd',
      locale: 'en',
    });
  });
  it('blocks a changed payload after review', () => {
    ready();
    c.review(null);
    c.toOfficerId = 5;
    closed.next(true);
    expect(service.createLoanReassignment).not.toHaveBeenCalled();
  });
  it('blocks permission revocation after review', () => {
    ready();
    c.review(null);
    grants = ['READ_LOAN'];
    closed.next(true);
    expect(service.createLoanReassignment).not.toHaveBeenCalled();
  });
  it('blocks duplicate review and submission', () => {
    ready();
    c.review(null);
    c.review(null);
    expect(dialog.open.calls.count()).toBe(1);
    closed.next(true);
    c.review(null);
    expect(service.createLoanReassignment.calls.count()).toBe(1);
  });
  it('does not mistake a command ID for completed assignment', () => {
    ready();
    c.review(null);
    closed.next(true);
    result.next({ commandId: 7 });
    result.complete();
    expect(c.notice).toContain('required approval');
    expect(c.locked).toBe(true);
    expect(c.pending).toBe(false);
  });
  it('allows correction after a definitive validation rejection', () => {
    ready();
    c.review(null);
    closed.next(true);
    result.error({ status: 400 });
    expect(c.uncertain).toBe(false);
    expect(c.locked).toBe(false);
    expect(c.error).toContain('rejected');
  });
  it('locks retries on a server error', () => {
    ready();
    c.review(null);
    closed.next(true);
    result.error({ status: 500 });
    expect(c.uncertain).toBe(true);
    expect(c.locked).toBe(true);
  });
  it('locks retries on a request timeout', fakeAsync(() => {
    ready();
    c.review(null);
    closed.next(true);
    tick(30001);
    expect(c.uncertain).toBe(true);
    expect(c.pending).toBe(false);
  }));
  it('unsubscribes on navigation', () => {
    ready();
    c.review(null);
    c.ngOnDestroy();
    closed.next(true);
    expect(service.createLoanReassignment).not.toHaveBeenCalled();
  });
});
describe('Bulk reassignment rendered form', () => {
  let fixture: ComponentFixture<BulkLoanReassignmnetComponent>;
  let service: any;
  beforeEach(async () => {
    service = {
      getOfficeTemplate: () => of({ loanOfficerOptions: officers }),
      getOfficerTemplate: () => of(summary),
      createLoanReassignment: jasmine.createSpy(),
    };
    await TestBed.configureTestingModule({
      declarations: [BulkLoanReassignmnetComponent],
      providers: [
        { provide: ActivatedRoute, useValue: { data: of({ offices }) } },
        { provide: OrganizationService, useValue: service },
        { provide: SettingsService, useValue: { businessDate: new Date(2026, 11, 3) } },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: ['ALL_FUNCTIONS'] }) } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(BulkLoanReassignmnetComponent);
    fixture.detectChanges();
    const c = fixture.componentInstance;
    c.officeId = 1;
    c.officeChanged();
    c.fromOfficerId = 3;
    c.officerChanged();
    c.toOfficerId = 4;
    fixture.detectChanges();
  });
  afterEach(() => TestBed.inject(MatDialog).closeAll());
  it('renders and selects a group account checkbox', () => {
    const checkbox: HTMLInputElement = fixture.nativeElement.querySelector('[aria-label="Select account QA12"]');
    checkbox.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.payload().loans).toEqual([12]);
    expect(fixture.nativeElement.textContent).toContain('Synthetic group');
  });
  it('opens a real review popup and preserves selection after Keep editing', fakeAsync(() => {
    const c = fixture.componentInstance;
    c.selectVisible(true);
    fixture.detectChanges();
    const button: HTMLButtonElement = Array.from(
      fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
    ).find((x) => x.textContent.includes('Review reassignment'));
    button.click();
    fixture.detectChanges();
    tick();
    const dialog: HTMLElement = document.querySelector('[role="dialog"]');
    expect(dialog.textContent).toContain('QA12');
    expect(dialog.textContent).toContain('Receiving officer');
    const cancel = Array.from(dialog.querySelectorAll('button')).find((x) => x.textContent.includes('Keep editing'));
    cancel.click();
    flush();
    expect(c.selected.size).toBe(2);
    expect(service.createLoanReassignment).not.toHaveBeenCalled();
  }));
});

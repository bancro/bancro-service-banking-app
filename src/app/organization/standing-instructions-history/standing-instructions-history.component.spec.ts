import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { BehaviorSubject, Subject, of } from 'rxjs';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { OrganizationService } from '../organization.service';
import { StandingInstructionsHistoryComponent } from './standing-instructions-history.component';

const template = {
  transferTypeOptions: [
    { id: 1, value: 'Account transfer' },
    { id: 2, value: 'Loan repayment' },
  ],
  fromAccountTypeOptions: [
    { id: 1, value: 'Loan account' },
    { id: 2, value: 'Savings account' },
  ],
};
const row = {
  id: 7,
  name: 'Synthetic standing instruction',
  status: 'failed',
  executionTime: [2026, 12, 7],
  amount: 250,
  fromClient: { id: 1, displayName: 'Local sender' },
  toClient: { id: 2, displayName: 'Local recipient' },
  fromAccount: { id: 4, accountNo: 'TEST0004', productName: 'Test savings' },
  toAccount: { id: 8, accountNo: 'TEST0008', productName: 'Test loan' },
  errorLog: 'Synthetic processing failure',
};
describe('Standing-instruction history workflow', () => {
  let c: StandingInstructionsHistoryComponent;
  let service: any;
  let response: Subject<any>;
  let grants: string[];
  let dialog: any;
  beforeEach(() => {
    response = new Subject();
    grants = ['READ_STANDINGINSTRUCTION'];
    dialog = { open: jasmine.createSpy() };
    service = {
      getStandingInstructions: jasmine.createSpy().and.returnValue(response),
      getStandingInstructionTemplate: jasmine.createSpy().and.returnValue(of(template)),
    };
    c = new StandingInstructionsHistoryComponent(
      { data: of({ standingInstructionsTemplate: template }) } as any,
      service,
      { getCredentials: () => ({ permissions: grants }) } as any,
      dialog,
    );
    c.ngOnInit();
  });
  afterEach(() => c.ngOnDestroy());
  function complete(total: number = 1, items: any[] = [row]) {
    response.next({ totalFilteredRecords: total, pageItems: items });
    response.complete();
  }
  it('requests a bounded first backend page with newest executions first', () => {
    c.search();
    expect(service.getStandingInstructions.calls.mostRecent().args[0]).toEqual({
      locale: 'en',
      dateFormat: 'yyyy-MM-dd',
      limit: 10,
      offset: 0,
      orderBy: 'executionTime',
      sortOrder: 'DESC',
    });
  });
  it('uses the returned total for next-page requests', () => {
    c.search();
    complete(22);
    service.getStandingInstructions.and.returnValue(of({ totalFilteredRecords: 22, pageItems: [row] }));
    c.loadPage(1);
    expect(service.getStandingInstructions.calls.mostRecent().args[0].offset).toBe(10);
    expect(c.page).toBe(1);
    expect(c.totalPages).toBe(3);
    expect(c.firstRow).toBe(11);
  });
  it('does not page outside the matching result count', () => {
    c.search();
    complete();
    c.loadPage(1);
    c.loadPage(-1);
    expect(service.getStandingInstructions).toHaveBeenCalledTimes(1);
  });
  it('resets to the first page when page size changes', () => {
    c.search();
    complete(50);
    c.page = 2;
    c.pageSize = 25;
    service.getStandingInstructions.and.returnValue(of({ totalFilteredRecords: 50, pageItems: [row] }));
    c.pageSizeChanged();
    const p = service.getStandingInstructions.calls.mostRecent().args[0];
    expect(p.offset).toBe(0);
    expect(p.limit).toBe(25);
  });
  it('rejects unsupported page sizes', () => {
    c.pageSize = 100000;
    c.search();
    expect(service.getStandingInstructions).not.toHaveBeenCalled();
  });
  it('includes the complete selected end date using the API exclusive upper bound', () => {
    c.fromDate = '2026-12-07';
    c.toDate = '2026-12-07';
    expect(c.valid).toBe(true);
    expect(c.filters().toDate).toBe('2026-12-08');
  });
  it('advances month and leap-day boundaries in UTC', () => {
    c.toDate = '2028-02-29';
    expect(c.filters().toDate).toBe('2028-03-01');
    c.toDate = '2026-12-31';
    expect(c.filters().toDate).toBe('2027-01-01');
  });
  it('supports one-sided date filters', () => {
    c.fromDate = '2026-12-07';
    expect(c.valid).toBe(true);
    expect(c.filters().toDate).toBeUndefined();
    c.fromDate = '';
    c.toDate = '2026-12-07';
    expect(c.valid).toBe(true);
    expect(c.filters().fromDate).toBeUndefined();
  });
  it('rejects reversed and invalid dates', () => {
    c.fromDate = '2026-12-08';
    c.toDate = '2026-12-07';
    expect(c.valid).toBe(false);
    c.fromDate = '2026-02-30';
    expect(c.valid).toBe(false);
  });
  it('does not crash result-state evaluation while dates are invalid', () => {
    c.search();
    complete();
    c.toDate = 'not-a-date';
    expect(() => c.stale).not.toThrow();
    expect(c.valid).toBe(false);
  });
  it('rejects nonpositive and fractional IDs', () => {
    for (const id of [0, -1, 1.5, NaN, Infinity]) {
      c.clientId = id;
      expect(c.valid).toBe(false);
    }
    c.clientId = null;
    c.accountId = -1;
    expect(c.valid).toBe(false);
  });
  it('uses client ID without also submitting a misleading name filter', () => {
    c.clientId = 42;
    c.clientName = 'Ignored name';
    expect(c.filters().clientId).toBe(42);
    expect(c.filters().clientName).toBeUndefined();
  });
  it('trims exact client names', () => {
    c.clientName = ' Local sender ';
    expect(c.filters().clientName).toBe('Local sender');
  });
  it('requires a known type when filtering by account ID', () => {
    c.accountId = 4;
    expect(c.valid).toBe(false);
    c.accountType = 2;
    expect(c.valid).toBe(true);
    expect(c.filters().fromAccountId).toBe(4);
  });
  it('clears an account ID when its type changes', () => {
    c.accountType = 2;
    c.accountId = 4;
    c.accountType = 1;
    c.accountTypeChanged();
    expect(c.accountId).toBeNull();
    expect(c.filters().fromAccountId).toBeUndefined();
  });
  it('rejects unsupported transfer and account types', () => {
    c.transferType = 99;
    expect(c.valid).toBe(false);
    c.transferType = null;
    c.accountType = 0;
    expect(c.valid).toBe(false);
  });
  it('omits account type alone because the API only applies it with an account ID', () => {
    c.accountType = 2;
    expect(c.filters().fromAccountType).toBeUndefined();
  });
  it('does not read history without permission', () => {
    grants = [];
    expect(c.valid).toBe(false);
    c.search();
    expect(service.getStandingInstructions).not.toHaveBeenCalled();
  });
  it('discards a result if permission was revoked while waiting', () => {
    c.search();
    grants = [];
    complete();
    expect(c.rows).toEqual([]);
    expect(c.searched).toBe(false);
  });
  it('blocks duplicate requests', () => {
    c.search();
    c.search();
    expect(service.getStandingInstructions).toHaveBeenCalledTimes(1);
  });
  it('shows an empty successful page distinctly from errors', () => {
    c.search();
    complete(0, []);
    expect(c.searched).toBe(true);
    expect(c.firstRow).toBe(0);
    expect(c.lastRow).toBe(0);
    expect(c.error).toBe('');
  });
  it('rejects malformed paging results', () => {
    c.search();
    response.next({ totalFilteredRecords: '12', pageItems: [row] });
    response.complete();
    expect(c.searched).toBe(false);
    expect(c.error).toContain('could not be read');
  });
  it('rejects a backend page larger than the requested size', () => {
    c.search();
    complete(
      15,
      Array.from({ length: 11 }, () => row),
    );
    expect(c.searched).toBe(false);
    expect(c.error).toContain('could not be read');
  });
  it('keeps old rows out of failed new searches', () => {
    c.rows = [row];
    c.searched = true;
    c.search();
    response.error({ status: 500 });
    expect(c.rows).toEqual([]);
    expect(c.searched).toBe(false);
    expect(c.searching).toBe(false);
  });
  it('releases loading state after timeout', fakeAsync(() => {
    c.search();
    tick(30001);
    expect(c.searching).toBe(false);
    expect(c.error).toContain('could not be loaded');
  }));
  it('prevents paging old results after filter changes', () => {
    c.search();
    complete(22);
    c.clientId = 42;
    expect(c.stale).toBe(true);
    c.loadPage(1);
    expect(service.getStandingInstructions).toHaveBeenCalledTimes(1);
  });
  it('does not reset filters during an active search', () => {
    c.clientId = 42;
    c.search();
    c.reset();
    expect(c.clientId).toBe(42);
  });
  it('resets results and filters together', () => {
    c.search();
    complete();
    c.clientId = 42;
    c.reset();
    expect(c.rows).toEqual([]);
    expect(c.clientId).toBeNull();
    expect(c.searched).toBe(false);
  });
  it('opens details only for a current returned row', () => {
    c.showDetails(row, null);
    expect(dialog.open).not.toHaveBeenCalled();
    c.rows = [row];
    c.showDetails(row, null);
    expect(c.selected).toBe(row);
    expect(dialog.open).toHaveBeenCalled();
  });
  it('blocks detail opening without read permission', () => {
    c.rows = [row];
    grants = [];
    c.showDetails(row, null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('rejects unavailable options and can reload them', () => {
    c.acceptTemplate(null);
    expect(c.valid).toBe(false);
    c.reloadOptions();
    expect(c.loaded).toBe(true);
    expect(c.error).toBe('');
  });
  it('unsubscribes pending reads on navigation', () => {
    c.search();
    c.ngOnDestroy();
    complete();
    expect(c.rows).toEqual([]);
    expect(c.searching).toBe(false);
  });
});
describe('Standing-instruction history rendered page', () => {
  let fixture: ComponentFixture<StandingInstructionsHistoryComponent>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [StandingInstructionsHistoryComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { data: new BehaviorSubject({ standingInstructionsTemplate: template }) },
        },
        {
          provide: OrganizationService,
          useValue: { getStandingInstructions: () => of({ totalFilteredRecords: 1, pageItems: [row] }) },
        },
        {
          provide: AuthenticationService,
          useValue: { getCredentials: () => ({ permissions: ['READ_STANDINGINSTRUCTION'] }) },
        },
        { provide: SettingsService, useValue: { language: { code: 'en' }, decimals: 2, dateFormat: 'dd MMMM yyyy' } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(StandingInstructionsHistoryComponent);
    fixture.detectChanges();
  });
  afterEach(() => TestBed.inject(MatDialog).closeAll());
  it('renders both parties and the paged execution amount', () => {
    fixture.componentInstance.search();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Local sender');
    expect(fixture.nativeElement.textContent).toContain('TEST0008');
    expect(fixture.nativeElement.textContent).toContain('250.00');
    expect(fixture.nativeElement.textContent).toContain('1–1 of 1');
  });
  it('opens an execution message in the real dialog and closes it', fakeAsync(() => {
    fixture.componentInstance.search();
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('[aria-label="View execution 7"]');
    button.click();
    fixture.detectChanges();
    tick();
    const dialog: HTMLElement = document.querySelector('[role="dialog"]');
    expect(dialog.textContent).toContain('Synthetic processing failure');
    const close: HTMLButtonElement = Array.from(dialog.querySelectorAll('button')).find((x) =>
      x.textContent.includes('Close'),
    );
    close.click();
    flush();
    expect(TestBed.inject(MatDialog).openDialogs.length).toBe(0);
  }));
});

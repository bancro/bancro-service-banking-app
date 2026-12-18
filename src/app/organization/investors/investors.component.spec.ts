import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { Subject, of, throwError } from 'rxjs';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { ExternalAssetOwnerService } from 'app/loans/services/external-asset-owner.service';
import { SettingsService } from 'app/settings/settings.service';
import { InvestorsComponent } from './investors.component';

const transfer = {
  transferId: 7,
  owner: { externalId: 'LOCAL-OWNER' },
  loan: { id: 9, externalId: 'LOCAL-LOAN' },
  transferExternalId: 'LOCAL-TRANSFER',
  status: 'PENDING',
  settlementDate: '2026-12-10',
  effectiveFrom: '2026-12-10',
  effectiveTo: '9999-12-31',
  purchasePriceRatio: '1.00',
  details: { totalOutstanding: 125.5, totalPrincipalOutstanding: 125.5, totalInterestOutstanding: 0 },
};
describe('Investor transfer workflow', () => {
  let c: InvestorsComponent;
  let service: any;
  let response: Subject<any>;
  let close: Subject<any>;
  let command: Subject<any>;
  let grants: string[];
  let signedIn: boolean;
  let dialog: any;
  let row: any;
  beforeEach(() => {
    row = JSON.parse(JSON.stringify(transfer));
    response = new Subject();
    close = new Subject();
    command = new Subject();
    signedIn = true;
    grants = ['CANCEL_ASSET_OWNER_TRANSACTION'];
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => close }) };
    service = {
      searchExternalAssetOwnerTransfer: jasmine.createSpy().and.returnValue(response),
      executeExternalAssetOwnerTransferCommand: jasmine.createSpy().and.returnValue(command),
    };
    c = new InvestorsComponent(
      service,
      { getCredentials: () => (signedIn ? { permissions: grants } : null) } as any,
      dialog,
    );
  });
  afterEach(() => c.ngOnDestroy());
  function complete(total: number = 1, rows: any[] = [row]) {
    response.next({ totalElements: total, content: rows });
    response.complete();
  }
  function loaded() {
    c.ngOnInit();
    complete();
  }
  function confirm() {
    c.cancelPendingSale(row, null);
    close.next(true);
    close.complete();
  }
  it('loads a bounded first backend page on entry', () => {
    c.ngOnInit();
    expect(service.searchExternalAssetOwnerTransfer).toHaveBeenCalledWith({ request: {}, page: 0, size: 10 });
  });
  it('maps settlement filters to the API submitted-date fields', () => {
    c.settlementFrom = '2026-12-07';
    c.settlementTo = '2026-12-10';
    c.text = '  LOCAL  ';
    c.search();
    expect(service.searchExternalAssetOwnerTransfer.calls.mostRecent().args[0].request).toEqual({
      text: 'LOCAL',
      submittedFromDate: '2026-12-07',
      submittedToDate: '2026-12-10',
    });
  });
  it('maps effective start/end boundaries without changing their dates', () => {
    c.effectiveFrom = '2026-01-01';
    c.effectiveTo = '2026-12-31';
    expect(c.filters()).toEqual({ effectiveFromDate: '2026-01-01', effectiveToDate: '2026-12-31' });
  });
  it('allows future settlement dates instead of imposing a transaction-date ceiling', () => {
    c.settlementTo = '2030-01-01';
    expect(c.valid).toBe(true);
  });
  ['2026-02-30', 'invalid', '2026-13-01'].forEach((value) =>
    it('rejects invalid date ' + value, () => {
      c.effectiveFrom = value;
      c.search();
      expect(service.searchExternalAssetOwnerTransfer).not.toHaveBeenCalled();
    }),
  );
  it('rejects reversed effective and settlement ranges', () => {
    c.effectiveFrom = '2026-12-08';
    c.effectiveTo = '2026-12-07';
    expect(c.valid).toBe(false);
    c.effectiveFrom = '';
    c.effectiveTo = '';
    c.settlementFrom = '2026-12-08';
    c.settlementTo = '2026-12-07';
    expect(c.valid).toBe(false);
  });
  it('bounds free text and supported page sizes', () => {
    c.text = 'x'.repeat(201);
    c.search();
    c.text = '';
    c.pageSize = 100000;
    c.search();
    expect(service.searchExternalAssetOwnerTransfer).not.toHaveBeenCalled();
  });
  it('uses the server total for paging and preserves the query', () => {
    c.text = 'LOCAL';
    c.search();
    complete(22);
    service.searchExternalAssetOwnerTransfer.and.returnValue(of({ totalElements: 22, content: [row] }));
    c.loadPage(1);
    expect(service.searchExternalAssetOwnerTransfer.calls.mostRecent().args[0]).toEqual({
      request: { text: 'LOCAL' },
      page: 1,
      size: 10,
    });
    expect(c.firstRow).toBe(11);
    expect(c.lastRow).toBe(11);
    expect(c.totalPages).toBe(3);
  });
  it('prevents out-of-range pagination and duplicate reads', () => {
    c.search();
    c.search();
    complete();
    c.loadPage(-1);
    c.loadPage(1);
    c.loadPage(1.5);
    expect(service.searchExternalAssetOwnerTransfer).toHaveBeenCalledTimes(1);
  });
  it('resets to the first backend page for a different size', () => {
    loaded();
    service.searchExternalAssetOwnerTransfer.and.returnValue(of({ totalElements: 1, content: [row] }));
    c.pageSize = 25;
    c.pageSizeChanged();
    expect(service.searchExternalAssetOwnerTransfer.calls.mostRecent().args[0].size).toBe(25);
    expect(c.page).toBe(0);
  });
  it('marks stale filters and blocks cancellation and paging until searched', () => {
    loaded();
    c.text = 'changed';
    expect(c.stale).toBe(true);
    c.loadPage(1);
    c.cancelPendingSale(row, null);
    expect(dialog.open).not.toHaveBeenCalled();
    expect(service.searchExternalAssetOwnerTransfer).toHaveBeenCalledTimes(1);
  });
  it('resets every filter and searches again', () => {
    loaded();
    c.text = 'a';
    c.effectiveFrom = '2026-01-01';
    c.settlementTo = '2026-12-31';
    service.searchExternalAssetOwnerTransfer.and.returnValue(of({ totalElements: 0, content: [] }));
    c.reset();
    expect(c.filters()).toEqual({});
    expect(c.total).toBe(0);
    expect(c.firstRow).toBe(0);
  });
  [
    null,
    {},
    { totalElements: -1, content: [] },
    { totalElements: 1, content: [null] },
    { totalElements: 1, content: [{ ...transfer, transferId: '7' }] },
    { totalElements: 0, content: [transfer] },
  ].forEach((value, index) =>
    it('rejects malformed result ' + index, () => {
      c.search();
      response.next(value);
      response.complete();
      expect(c.searched).toBe(false);
      expect(c.error).toContain('could not be read');
    }),
  );
  it('shows a read failure and permits a retry', () => {
    c.search();
    response.error({ status: 500 });
    expect(c.loading).toBe(false);
    expect(c.error).toContain('could not be loaded');
    service.searchExternalAssetOwnerTransfer.and.returnValue(of({ totalElements: 0, content: [] }));
    c.search();
    expect(c.searched).toBe(true);
  });
  it('times out a stalled read', fakeAsync(() => {
    c.search();
    tick(30001);
    expect(c.loading).toBe(false);
    expect(c.error).toContain('could not be loaded');
  }));
  it('does not read or expose a late response after sign-out', () => {
    signedIn = false;
    c.search();
    expect(service.searchExternalAssetOwnerTransfer).not.toHaveBeenCalled();
    signedIn = true;
    c.search();
    signedIn = false;
    complete();
    expect(c.rows).toEqual([]);
  });
  it('displays details as a snapshot and rejects unlisted rows', () => {
    loaded();
    c.showDetails({ ...row }, null);
    expect(dialog.open).not.toHaveBeenCalled();
    c.showDetails(row, null);
    row.owner.externalId = 'changed';
    expect(c.selected.owner.externalId).toBe('LOCAL-OWNER');
  });
  it('allows authenticated read-only access but hides mutations', () => {
    grants = [];
    loaded();
    expect(c.rows.length).toBe(1);
    expect(c.canCancel).toBe(false);
    c.cancelPendingSale(row, null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('allows ALL_FUNCTIONS cancellation and only for pending transfers', () => {
    grants = ['ALL_FUNCTIONS'];
    loaded();
    expect(c.canCancelRow(row)).toBe(true);
    row.status = 'ACTIVE';
    expect(c.canCancelRow(row)).toBe(false);
  });
  [false, undefined, null, { cancel: true }].forEach((value, index) =>
    it('dismissal never sends cancellation ' + index, () => {
      loaded();
      c.cancelPendingSale(row, null);
      close.next(value);
      close.complete();
      expect(service.executeExternalAssetOwnerTransferCommand).not.toHaveBeenCalled();
      expect(c.reviewing).toBe(false);
    }),
  );
  it('does not open two cancellation reviews', () => {
    loaded();
    c.cancelPendingSale(row, null);
    c.cancelPendingSale(row, null);
    expect(dialog.open).toHaveBeenCalledTimes(1);
  });
  it('rechecks permission after the review popup', () => {
    loaded();
    c.cancelPendingSale(row, null);
    grants = [];
    close.next(true);
    close.complete();
    expect(service.executeExternalAssetOwnerTransferCommand).not.toHaveBeenCalled();
    expect(c.error).toContain('access changed');
  });
  it('rejects altered or removed reviewed transfers', () => {
    loaded();
    c.cancelPendingSale(row, null);
    row.transferId = 8;
    close.next(true);
    close.complete();
    expect(service.executeExternalAssetOwnerTransferCommand).not.toHaveBeenCalled();
  });
  it('sends only the reviewed transfer and blocks duplicate submission', () => {
    loaded();
    confirm();
    c.cancelPendingSale(row, null);
    expect(service.executeExternalAssetOwnerTransferCommand).toHaveBeenCalledWith(
      '7',
      { transferExternalId: 'LOCAL-TRANSFER' },
      'cancel',
    );
    expect(service.executeExternalAssetOwnerTransferCommand).toHaveBeenCalledTimes(1);
    command.next({ commandId: 45 });
    command.complete();
    expect(c.notice).toContain('Check approval status');
    expect(c.uncertain).toBe(true);
  });
  it('locks an ambiguous cancellation response without reporting success', () => {
    loaded();
    confirm();
    command.next({});
    command.complete();
    expect(c.uncertain).toBe(true);
    expect(c.error).toContain('could not be confirmed');
    expect(c.notice).toBe('');
  });
  it('locks an unknown transport outcome', () => {
    loaded();
    confirm();
    command.error({ status: 0 });
    expect(c.uncertain).toBe(true);
    expect(c.saving).toBe(false);
  });
  it('does not treat a backend rejection as success', () => {
    loaded();
    confirm();
    command.error({ status: 403 });
    expect(c.uncertain).toBe(false);
    expect(c.error).toContain('rejected');
    expect(c.notice).toBe('');
  });
  it('locks timeout after submission', fakeAsync(() => {
    loaded();
    confirm();
    tick(30001);
    expect(c.uncertain).toBe(true);
    expect(c.saving).toBe(false);
  }));
  it('unsubscribes reads and dialog callbacks on navigation', () => {
    loaded();
    c.cancelPendingSale(row, null);
    c.ngOnDestroy();
    close.next(true);
    expect(service.executeExternalAssetOwnerTransferCommand).not.toHaveBeenCalled();
  });
});

describe('Investor transfers rendered page', () => {
  let fixture: ComponentFixture<InvestorsComponent>;
  let mutation: any;
  beforeEach(async () => {
    mutation = jasmine.createSpy().and.returnValue(of({ commandId: 45 }));
    await TestBed.configureTestingModule({
      declarations: [InvestorsComponent],
      providers: [
        {
          provide: ExternalAssetOwnerService,
          useValue: {
            searchExternalAssetOwnerTransfer: () => of({ totalElements: 1, content: [transfer] }),
            executeExternalAssetOwnerTransferCommand: mutation,
          },
        },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: ['ALL_FUNCTIONS'] }) } },
        { provide: SettingsService, useValue: { language: { code: 'en' }, decimals: 2, dateFormat: 'dd MMMM yyyy' } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(InvestorsComponent);
    fixture.detectChanges();
  });
  afterEach(() => TestBed.inject(MatDialog).closeAll());
  it('renders references, amount, open-ended period and pagination', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('LOCAL-OWNER');
    expect(text).toContain('LOCAL-LOAN');
    expect(text).toContain('125.50');
    expect(text).toContain('Open ended');
    expect(text).toContain('1–1 of 1');
  });
  it('renders a real detail popup with zero balances and closes it', fakeAsync(() => {
    fixture.nativeElement.querySelector('[aria-label="View transfer 7"]').click();
    fixture.detectChanges();
    tick();
    const dialog: HTMLElement = document.querySelector('[role="dialog"]');
    expect(dialog.textContent).toContain('Interest outstanding');
    expect(dialog.textContent).toContain('0.00');
    const button: HTMLButtonElement = Array.from(dialog.querySelectorAll('button')).find((x) =>
      x.textContent.includes('Close'),
    );
    button.click();
    flush();
    expect(TestBed.inject(MatDialog).openDialogs.length).toBe(0);
  }));
  it('opens the actual cancellation popup and keeps the transfer without a write', fakeAsync(() => {
    fixture.nativeElement.querySelector('[aria-label="Cancel pending transfer 7"]').click();
    fixture.detectChanges();
    tick();
    const dialog: HTMLElement = document.querySelector('[role="dialog"]');
    expect(dialog.textContent).toContain('LOCAL-TRANSFER');
    const button: HTMLButtonElement = Array.from(dialog.querySelectorAll('button')).find((x) =>
      x.textContent.includes('Keep transfer'),
    );
    button.click();
    flush();
    expect(mutation).not.toHaveBeenCalled();
    expect(fixture.componentInstance.reviewing).toBe(false);
  }));
});

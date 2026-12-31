import { ComponentFixture, TestBed, waitForAsync, fakeAsync, tick } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { Subject, of } from 'rxjs';
import { SharedModule } from '../shared/shared.module';
import { DirectivesModule } from '../directives/directives.module';
import { AuthenticationService } from '../core/authentication/authentication.service';
import { ReconciliationComponent } from './reconciliation.component';
import { ReconciliationService } from './reconciliation.service';

describe('Reconciliation workspace workflows', () => {
  let fixture: ComponentFixture<ReconciliationComponent>;
  let component: ReconciliationComponent;
  let service: any;
  let summary: Subject<any>;
  let batches: Subject<any>;
  let exceptions: Subject<any>;
  let action: Subject<any>;
  let permissions: string[];
  const item = {
    id: 'item-1',
    batchReference: 'BATCH-TEST',
    providerReference: 'PROVIDER-TEST',
    resolutionStatus: 'OPEN',
    amount: 12.5,
  };
  beforeEach(waitForAsync(() => {
    summary = new Subject();
    batches = new Subject();
    exceptions = new Subject();
    action = new Subject();
    permissions = ['ALL_FUNCTIONS'];
    service = {
      summary: jasmine.createSpy('summary').and.returnValue(summary),
      batchPage: jasmine.createSpy('batchPage').and.returnValue(batches),
      exceptionPage: jasmine.createSpy('exceptionPage').and.returnValue(exceptions),
      batch: jasmine.createSpy('batch').and.returnValue(of({ id: 'batch-1', items: [] })),
      batchLinesPage: jasmine
        .createSpy('batchLinesPage')
        .and.returnValue(of({ batch: { id: 'batch-1' }, pageItems: [], totalFilteredRecords: 0 })),
      generateSimulatorBatch: jasmine.createSpy('generateSimulatorBatch').and.returnValue(action),
      reconcile: jasmine.createSpy('reconcile').and.returnValue(action),
      resolveException: jasmine.createSpy('resolveException').and.returnValue(action),
    };
    TestBed.configureTestingModule({
      declarations: [ReconciliationComponent],
      imports: [SharedModule, DirectivesModule],
      providers: [
        { provide: ReconciliationService, useValue: service },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));
  beforeEach(() => {
    fixture = TestBed.createComponent(ReconciliationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  afterEach(() => {
    TestBed.inject(MatDialog).closeAll();
    fixture.destroy();
  });
  function showException(status: string = 'OPEN') {
    summary.next({ openExceptions: 1 });
    batches.next({ pageItems: [], totalFilteredRecords: 0 });
    exceptions.next({ pageItems: [{ ...item, resolutionStatus: status }], totalFilteredRecords: 1 });
    fixture.detectChanges();
  }
  it('keeps datepicker model identity stable across change detection and invalidates only changed dates', fakeAsync(() => {
    component.fromDate = '2026-12-01';
    component.toDate = '2026-12-05';
    const from = component.fromDateValue;
    const to = component.toDateValue;
    for (let i = 0; i < 5; i++) {
      fixture.detectChanges();
      tick();
      expect(component.fromDateValue).toBe(from);
      expect(component.toDateValue).toBe(to);
    }
    component.fromDateValue = new Date(2026, 11, 2);
    expect(component.fromDate).toBe('2026-12-02');
    expect(component.fromDateValue).not.toBe(from);
    expect(component.toDateValue).toBe(to);
    component.toDateValue = null;
    expect(component.toDate).toBe('');
    expect(component.toDateValue).toBeNull();
  }));
  function openResolution(status: string = 'OPEN') {
    showException(status);
    const buttons: HTMLButtonElement[] = Array.from(fixture.nativeElement.querySelectorAll('button'));
    buttons.find((button) => button.textContent.trim() === (status === 'OPEN' ? 'Acknowledge' : 'Reopen')).click();
    fixture.detectChanges();
    tick();
    fixture.detectChanges();
    expect(document.querySelector('[role="dialog"]')).toBeTruthy();
  }
  it('applies the same date and rail to summary, batch count and exception count', () => {
    component.fromDate = '2026-12-01';
    component.toDate = '2026-12-05';
    component.rail = 'NPS';
    component.refresh();
    expect(service.summary).toHaveBeenCalledWith('2026-12-01', '2026-12-05', 'NPS');
    expect(service.batchPage).toHaveBeenCalledWith('2026-12-01', '2026-12-05', 'NPS', 0, 10);
    expect(service.exceptionPage).toHaveBeenCalledWith('2026-12-01', '2026-12-05', 'NPS', 'OPEN', 0, 10);
  });
  it('keeps loading states independent and does not report a request error as an empty result', () => {
    summary.next({ openExceptions: 4 });
    fixture.detectChanges();
    expect(component.loading).toBe(false);
    expect(component.batchesLoading).toBe(true);
    expect(component.exceptionsLoading).toBe(true);
    batches.error({ status: 500 });
    exceptions.next({ pageItems: [], totalFilteredRecords: 0 });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Batch records are unavailable');
    expect(fixture.nativeElement.textContent).toContain('No matching exceptions');
    expect(fixture.nativeElement.textContent).not.toContain('No matching batches');
  });
  it('cancels superseded requests and retains the applied filters while paging', () => {
    const oldBatches = batches;
    batches = new Subject();
    service.batchPage.and.returnValue(batches);
    const oldRail = component.rail;
    component.rail = 'NPS';
    component.changeBatchPage({ pageIndex: 3, pageSize: 10, length: 50 });
    expect(oldBatches.observers.length).toBe(0);
    expect(service.batchPage.calls.mostRecent().args).toEqual([component.fromDate, component.toDate, oldRail, 30, 10]);
    oldBatches.next({ pageItems: [{ id: 'stale' }], totalFilteredRecords: 99 });
    expect(component.batches).toEqual([]);
    component.refresh();
    expect(service.batchPage.calls.mostRecent().args[2]).toBe('NPS');
    expect(component.batchPageIndex).toBe(0);
  });
  it('validates the date range before making requests', () => {
    service.summary.calls.reset();
    service.batchPage.calls.reset();
    component.fromDate = '2026-12-05';
    component.toDate = '2026-12-01';
    component.refresh();
    expect(service.summary).not.toHaveBeenCalled();
    expect(service.batchPage).not.toHaveBeenCalled();
    expect(component.error).toContain('on or after');
  });
  it('loads only the requested settlement-line page and displays the complete total', () => {
    const detail = new Subject<any>();
    service.batchLinesPage.and.returnValue(detail);
    component.selectBatch({ id: 'batch-1', batchReference: 'DETAIL-TEST' });
    expect(service.batchLinesPage).toHaveBeenCalledWith('batch-1', 0, 10);
    detail.next({ batch: { id: 'batch-1', batchReference: 'DETAIL-TEST' }, pageItems: [], totalFilteredRecords: 261 });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[aria-label="Settlement line pages"]').textContent).toContain('261');
    fixture.nativeElement.querySelector('[aria-label="Settlement line pages"] button[aria-label="Next page"]').click();
    expect(service.batchLinesPage).toHaveBeenCalledWith('batch-1', 10, 10);
  });
  it('cancels stale batch details when selecting a different batch or applying filters', () => {
    const first = new Subject<any>();
    const second = new Subject<any>();
    service.batchLinesPage.and.returnValues(first, second);
    component.selectBatch({ id: 'first' });
    component.detailPageIndex = 3;
    component.selectBatch({ id: 'second' });
    expect(first.observers.length).toBe(0);
    expect(component.detailPageIndex).toBe(0);
    first.next({ batch: { id: 'first' }, pageItems: [], totalFilteredRecords: 99 });
    expect(component.selectedBatch.id).toBe('second');
    component.refresh();
    expect(second.observers.length).toBe(0);
    expect(component.selectedBatch).toBeNull();
  });
  it('offers a detail retry without presenting failures as empty settlement lines', () => {
    const detail = new Subject<any>();
    service.batchLinesPage.and.returnValue(detail);
    component.selectBatch({ id: 'batch-1' });
    detail.error({ status: 500 });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Settlement lines are unavailable.');
    expect(fixture.nativeElement.textContent).not.toContain('No settlement lines.');
    service.batchLinesPage.and.returnValue(of({ batch: { id: 'batch-1' }, pageItems: [], totalFilteredRecords: 0 }));
    const button = Array.from(fixture.nativeElement.querySelectorAll('button')).find(
      (b: HTMLButtonElement) => b.textContent.trim() === 'Retry settlement lines',
    ) as HTMLButtonElement;
    button.click();
    fixture.detectChanges();
    expect(component.detailError).toBe('');
    expect(fixture.nativeElement.textContent).toContain('No settlement lines.');
  });
  it('opens a required-note dialog and cancellation makes no mutation', fakeAsync(() => {
    openResolution();
    component.resolutionNote = '   ';
    component.saveResolution();
    expect(service.resolveException).not.toHaveBeenCalled();
    component.closeResolution();
    fixture.detectChanges();
    tick(500);
    fixture.detectChanges();
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('BATCH-TEST');
  }));
  it('prevents duplicate acknowledgements, blocks closing while saving and refreshes the counts', fakeAsync(() => {
    openResolution();
    component.resolutionNote = '  Provider evidence checked  ';
    component.saveResolution();
    component.saveResolution();
    expect(service.resolveException).toHaveBeenCalledTimes(1);
    expect(service.resolveException).toHaveBeenCalledWith('item-1', 'RESOLVE', 'Provider evidence checked');
    expect(component.resolutionDialog.disableClose).toBe(true);
    component.closeResolution();
    expect(component.resolutionDialog).toBeTruthy();
    action.next({ resolutionStatus: 'RESOLVED' });
    fixture.detectChanges();
    tick(500);
    fixture.detectChanges();
    expect(component.busy).toBe(false);
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(service.summary.calls.count()).toBe(2);
    expect(service.exceptionPage.calls.count()).toBe(2);
    expect(component.message).toContain('audit trail');
  }));
  it('retains the investigation note after a failed acknowledgement and permits retry', fakeAsync(() => {
    openResolution();
    component.resolutionNote = 'Evidence retained';
    component.saveResolution();
    action.error({ status: 400, error: { defaultUserMessage: 'Update rejected' } });
    fixture.detectChanges();
    expect(component.resolutionNote).toBe('Evidence retained');
    expect(component.busy).toBe(false);
    expect(document.querySelector('[role="dialog"] [role="alert"]').textContent).toContain('Update rejected');
    action = new Subject();
    service.resolveException.and.returnValue(action);
    component.saveResolution();
    expect(service.resolveException).toHaveBeenCalledTimes(2);
  }));
  it('allows acknowledged exceptions to be reopened with an audit note', fakeAsync(() => {
    openResolution('RESOLVED');
    component.resolutionNote = 'Additional provider evidence';
    component.saveResolution();
    expect(service.resolveException).toHaveBeenCalledTimes(1);
    expect(service.resolveException).toHaveBeenCalledWith('item-1', 'REOPEN', 'Additional provider evidence');
  }));
  it('blocks duplicate simulator requests and cancels data subscriptions on destruction', () => {
    component.generateSimulatorBatch();
    component.generateSimulatorBatch();
    expect(service.generateSimulatorBatch).toHaveBeenCalledTimes(1);
    component.ngOnDestroy();
    expect(summary.observers.length).toBe(0);
    expect(batches.observers.length).toBe(0);
    expect(exceptions.observers.length).toBe(0);
    expect(action.observers.length).toBe(0);
  });
  it('hides mutation controls for read-only permissions', () => {
    permissions = ['READ_BANCRO_RECONCILIATION'];
    fixture.destroy();
    fixture = TestBed.createComponent(ReconciliationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    showException();
    expect(fixture.nativeElement.textContent).not.toContain('Generate NIP simulator batch');
    expect(
      Array.from(fixture.nativeElement.querySelectorAll('button')).some(
        (button: HTMLButtonElement) => button.textContent.trim() === 'Acknowledge',
      ),
    ).toBe(false);
  });
  it('times out a stalled summary without blocking loaded lists, then recovers on retry', fakeAsync(() => {
    // Refresh inside fakeAsync so the request deadline is controlled by the test clock.
    component.refresh();
    batches.next({ pageItems: [{ id: 'ready' }], totalFilteredRecords: 1 });
    exceptions.next({ pageItems: [], totalFilteredRecords: 0 });
    tick(14999);
    expect(component.loading).toBe(true);
    expect(component.batchesLoading).toBe(false);
    expect(component.batches[0].id).toBe('ready');
    tick(1);
    expect(component.loading).toBe(false);
    expect(component.summaryError).toContain('15 seconds');
    expect(summary.observers.length).toBe(0);
    service.summary.and.returnValue(of({ payments: { successCount: 3 } }));
    component.loadSummary();
    expect(component.summaryError).toBe('');
    expect(component.summary.payments.successCount).toBe(3);
  }));
});

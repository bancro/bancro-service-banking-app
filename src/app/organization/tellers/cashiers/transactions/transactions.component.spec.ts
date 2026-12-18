import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of, Subject } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { OrganizationService } from 'app/organization/organization.service';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { TransactionsComponent } from './transactions.component';

describe('Cashier transactions workspace', () => {
  let fixture: ComponentFixture<TransactionsComponent>;
  let c: TransactionsComponent;
  let service: any;
  let requests: Subject<any>[];
  let permissions: string[];
  function reply(total: number = 21, amount: number = 12): any {
    return {
      tellerId: 2,
      cashierId: 7,
      cashierName: 'Synthetic cashier',
      officeName: 'Head Office',
      tellerName: 'QA Teller',
      netCash: 12,
      sumCashAllocation: 0,
      sumInwardCash: 12,
      sumOutwardCash: 0,
      sumCashSettlement: 0,
      cashierTransactions: {
        totalFilteredRecords: total,
        pageItems: [
          {
            id: 5,
            txnDate: [2026, 12, 3],
            txnType: { id: 103, value: 'Cash In' },
            txnAmount: amount,
            txnNote: 'Synthetic history',
          },
        ],
      },
    };
  }
  beforeEach(async () => {
    requests = [];
    permissions = ['ALL_FUNCTIONS'];
    service = {
      getCashierSummaryAndTransactions: jasmine.createSpy().and.callFake(() => {
        const next = new Subject();
        requests.push(next);
        return next;
      }),
    };
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [TransactionsComponent],
      providers: [
        { provide: OrganizationService, useValue: service },
        { provide: SettingsService, useValue: { dateFormat: 'dd MMMM yyyy', language: { code: 'en' }, decimals: 2 } },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
        {
          provide: ActivatedRoute,
          useFactory: () => ({
            ...TestBed.inject(Router).routerState.root,
            parent: { snapshot: { params: { id: '7' } }, parent: { parent: { snapshot: { params: { id: '2' } } } } },
            data: of({
              currencies: {
                selectedCurrencyOptions: [
                  { code: 'NGN', name: 'Nigerian Naira' },
                  { code: 'USD', name: 'US Dollar' },
                ],
              },
            }),
          }),
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(TransactionsComponent);
    c = fixture.componentInstance;
    fixture.detectChanges();
  });
  afterEach(() => fixture.destroy());
  it('loads the first configured currency with backend paging and renders its totals', () => {
    expect(service.getCashierSummaryAndTransactions).toHaveBeenCalledWith('2', '7', 'NGN', 0, 10);
    requests[0].next(reply());
    requests[0].complete();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Synthetic history');
    expect(fixture.nativeElement.textContent).toContain('21 transactions');
    expect(fixture.nativeElement.querySelector('mat-form-field')).toBeNull();
  });
  it('requests the next page from the backend and resets offset on page-size changes', () => {
    requests[0].next(reply());
    requests[0].complete();
    c.move(1);
    expect(service.getCashierSummaryAndTransactions).toHaveBeenCalledWith('2', '7', 'NGN', 10, 10);
    requests[1].next(reply());
    requests[1].complete();
    c.resize('25');
    expect(service.getCashierSummaryAndTransactions).toHaveBeenCalledWith('2', '7', 'NGN', 0, 25);
    c.resize('999');
    expect(service.getCashierSummaryAndTransactions).toHaveBeenCalledTimes(3);
  });
  it('cancels the previous currency request so late responses cannot replace current results', () => {
    c.currencySelector.setValue('USD');
    expect(requests[0].observers.length).toBe(0);
    requests[1].next(reply(1, 24));
    requests[1].complete();
    requests[0].next(reply(1, 999));
    expect(c.rows[0].txnAmount).toBe(24);
    expect(service.getCashierSummaryAndTransactions).toHaveBeenCalledWith('2', '7', 'USD', 0, 10);
  });
  it('clears previous totals and rows when refresh fails, then allows retry', () => {
    requests[0].next(reply());
    requests[0].complete();
    c.load();
    requests[1].error({ status: 500 });
    fixture.detectChanges();
    expect(c.rows).toEqual([]);
    expect(c.cashierData).toBeNull();
    expect(c.error).toContain('could not be loaded');
    c.load();
    expect(service.getCashierSummaryAndTransactions).toHaveBeenCalledTimes(3);
  });
  it('rejects mismatched cashier data', () => {
    requests[0].next({ ...reply(), cashierId: 99 });
    requests[0].complete();
    expect(c.error).toContain('could not be verified');
    expect(c.rows).toEqual([]);
  });
  it('renders an explicit empty state and disables paging beyond the results', () => {
    const result = reply(0);
    result.cashierTransactions.pageItems = [];
    requests[0].next(result);
    requests[0].complete();
    fixture.detectChanges();
    c.move(1);
    c.move(-1);
    expect(fixture.nativeElement.textContent).toContain('No transactions for this currency');
    expect(service.getCashierSummaryAndTransactions).toHaveBeenCalledTimes(1);
  });
  it('only exposes cash actions to permitted users', () => {
    permissions = ['READ_TELLER'];
    fixture.destroy();
    fixture = TestBed.createComponent(TransactionsComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain('Allocate cash');
    expect(fixture.nativeElement.textContent).not.toContain('Settle cash');
  });
  it('unsubscribes pending requests when the page closes', () => {
    c.ngOnDestroy();
    expect(requests[0].observers.length).toBe(0);
  });
});

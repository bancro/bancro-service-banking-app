import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { BehaviorSubject, of } from 'rxjs';
import { SharedModule } from '../../../shared/shared.module';
import { SettingsService } from '../../../settings/settings.service';
import { LoansService } from '../../loans.service';
import { TransactionsTabComponent } from './transactions-tab.component';

describe('Loan transaction filtering and safe cancellation', () => {
  let component: TransactionsTabComponent;
  let fixture: ComponentFixture<TransactionsTabComponent>;
  let routeData: BehaviorSubject<any>;
  let rows: any[];
  let loans: any;
  beforeEach(waitForAsync(() => {
    rows = [
      { id: 60, date: [2026, 12, 3], amount: 1000, type: { id: 1, value: 'Disbursement' } },
      { id: 61, date: [2026, 12, 3], amount: 0, type: { id: 10, accrual: true, value: 'Accrual' } },
      { id: 62, date: [2026, 12, 4], amount: 100, type: { id: 2, value: 'Repayment' } },
    ];
    routeData = new BehaviorSubject({ loanDetailsData: { transactions: rows, status: { value: 'Active' } } });
    loans = { executeLoansAccountTransactionsCommand: jasmine.createSpy() };
    TestBed.configureTestingModule({
      declarations: [TransactionsTabComponent],
      imports: [SharedModule],
      providers: [
        {
          provide: ActivatedRoute,
          useFactory: (router: Router) => ({
            ...router.routerState.root,
            parent: { parent: { data: routeData, snapshot: { params: { loanId: 26, clientId: 1115 } } } },
          }),
          deps: [Router],
        },
        {
          provide: SettingsService,
          useValue: {
            dateFormat: 'dd MMMM yyyy',
            language: { code: 'en' },
            decimals: '2',
            businessDate: new Date(2026, 11, 5),
          },
        },
        { provide: LoansService, useValue: loans },
        { provide: MatDialog, useValue: { open: () => ({ afterClosed: () => of(undefined) }) } },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TransactionsTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders every row without mutating the resolver data used by other tabs', () => {
    expect(component.dataSource.data.length).toBe(3);
    expect(rows[0].date).toEqual([2026, 12, 3]);
    expect(component.transactions[0].date instanceof Date).toBe(true);
    expect(component.transactions[0]).not.toBe(rows[0]);
  });
  it('uses the actual checkbox state for pointer and keyboard accrual filtering', () => {
    const checkbox: HTMLInputElement = fixture.nativeElement.querySelector('input[type=checkbox]');
    checkbox.click();
    fixture.detectChanges();
    expect(component.hideAccrualsParam.value).toBe(true);
    expect(component.dataSource.data.map((row) => row.id)).toEqual([60, 62]);
    checkbox.click();
    fixture.detectChanges();
    expect(component.dataSource.data.map((row) => row.id)).toEqual([60, 61, 62]);
  });
  it('handles a loan without transactions and updates when the resolver changes', () => {
    routeData.next({ loanDetailsData: { status: { value: 'Active' } } });
    fixture.detectChanges();
    expect(component.dataSource.data).toEqual([]);
    routeData.next({ loanDetailsData: { transactions: rows, status: { value: 'Active' } } });
    expect(component.dataSource.data.length).toBe(3);
  });
  it('resets pagination when filtering records', () => {
    const firstPage = spyOn(component.paginator, 'firstPage');
    component.applyFilter('62');
    expect(firstPage).toHaveBeenCalled();
    expect(component.dataSource.filteredData.map((row) => row.id)).toEqual([62]);
  });
  it('does not undo a transaction when the confirmation is dismissed', () => {
    expect(() =>
      component.undoTransaction(
        { id: 80, type: { id: 27, chargeoff: true, value: 'Charge-off' } },
        new MouseEvent('click'),
      ),
    ).not.toThrow();
    expect(loans.executeLoansAccountTransactionsCommand).not.toHaveBeenCalled();
  });
  it('unsubscribes from route updates when leaving the account', () => {
    expect(routeData.observers.length).toBe(1);
    fixture.destroy();
    expect(routeData.observers.length).toBe(0);
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from '../../../shared/shared.module';
import { SettingsService } from '../../../settings/settings.service';
import { TransactionsTabComponent } from './transactions-tab.component';

describe('Savings transaction workspace', () => {
  let fixture: ComponentFixture<TransactionsTabComponent>;
  let model: any;
  beforeEach(async () => {
    model = {
      status: { value: 'Active' },
      summary: { accountBalance: 99000.6 },
      transactions: [
        {
          id: 114,
          date: [2026, 12, 3],
          amount: 1100.3,
          runningBalance: 99000.6,
          transactionType: { value: 'Deposit', deposit: true },
        },
        {
          id: 109,
          date: [2026, 12, 3],
          amount: 100,
          runningBalance: 97900.3,
          transactionType: { value: 'Withdrawal', withdrawal: true },
        },
        {
          id: 108,
          reversed: true,
          date: [2026, 12, 3],
          amount: 100,
          transactionType: { value: 'Deposit', deposit: true },
        },
      ],
    };
    await TestBed.configureTestingModule({
      declarations: [TransactionsTabComponent],
      imports: [SharedModule],
      providers: [
        {
          provide: ActivatedRoute,
          useFactory: (router: Router) => ({
            ...router.routerState.root,
            parent: { parent: { data: of({ savingsAccountData: model }) } },
          }),
          deps: [Router],
        },
        { provide: SettingsService, useValue: { dateFormat: 'dd MMMM yyyy', language: { code: 'en' }, decimals: '2' } },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  });
  function render() {
    fixture = TestBed.createComponent(TransactionsTabComponent);
    fixture.detectChanges();
  }
  it('shows debit/credit values and omits reversed movements', () => {
    render();
    expect(fixture.componentInstance.dataSource.data.length).toBe(2);
    expect(fixture.nativeElement.textContent).toContain('1,100.30');
    expect(fixture.nativeElement.textContent).toContain('99,000.60');
    expect(fixture.nativeElement.textContent).not.toContain('N/A');
  });
  it('uses named receipt/journal actions with SVG icons and ten-row pagination', () => {
    render();
    const page = fixture.nativeElement;
    expect(page.querySelectorAll('button[aria-label="View receipt"]').length).toBe(2);
    expect(page.querySelectorAll('.account-action-button svg').length).toBe(4);
    expect(fixture.componentInstance.dataSource.paginator.pageSize).toBe(10);
  });
  it('shows a clear empty state', () => {
    model.transactions = [];
    render();
    expect(fixture.componentInstance.accountWithTransactions).toBe(false);
    expect(fixture.nativeElement.textContent).toContain('No transactions yet');
  });
});

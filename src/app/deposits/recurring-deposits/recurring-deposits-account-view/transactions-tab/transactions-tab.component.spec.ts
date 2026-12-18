import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { SettingsService } from 'app/settings/settings.service';
import { TransactionsTabComponent } from './transactions-tab.component';

describe('TransactionsTabComponent resolved account tab', () => {
  let fixture: ComponentFixture<TransactionsTabComponent>;
  let model: any;
  let route: any;
  beforeEach(async () => {
    model = {
      id: 42,
      status: { value: 'Active' },
      transactions: [
        {
          id: 91,
          date: [2026, 12, 7],
          transactionType: { value: 'Validation deposit', deposit: true },
          amount: 1250.75,
          runningBalance: 1350.75,
        },
      ],
    };
    route = { parent: { data: of({ recurringDepositsAccountData: model }) } };
    await TestBed.configureTestingModule({
      declarations: [TransactionsTabComponent],
      providers: [
        { provide: ActivatedRoute, useValue: route },
        { provide: SettingsService, useValue: { language: { code: 'en' }, decimals: 2, dateFormat: 'dd MMMM yyyy' } },
      ],
    }).compileComponents();
  });
  function render() {
    fixture = TestBed.createComponent(TransactionsTabComponent);
    fixture.detectChanges();
  }
  it('renders populated data supplied by the parent account route', () => {
    render();
    expect(fixture.nativeElement.textContent).toContain('Validation deposit');
  });
  it('renders an empty account section without a route or data error', () => {
    model.transactions = [];
    route.parent.data = of({ recurringDepositsAccountData: model });
    render();
    expect(fixture.nativeElement.querySelectorAll('tr.mat-row').length).toBe(0);
  });
  it('separates debit transactions from deposits', () => {
    render();
    expect(fixture.componentInstance.isDebit({ withdrawal: true })).toBe(true);
    expect(fixture.componentInstance.isDebit({ deposit: true })).toBe(false);
  });
  it('opens the selected transaction relative to its account', () => {
    render();
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.returnValue(Promise.resolve(true));
    fixture.componentInstance.showTransactions({ id: 91 });
    expect(navigate).toHaveBeenCalledWith([91], { relativeTo: route });
  });
});

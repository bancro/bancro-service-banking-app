import { SettingsService } from 'app/settings/settings.service';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SavingsAccountTransactionsComponent } from './savings-account-transactions.component';

describe('TransactionsComponent', () => {
  let component: SavingsAccountTransactionsComponent;
  let fixture: ComponentFixture<SavingsAccountTransactionsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      providers: [
        {
          provide: SettingsService,
          useValue: { businessDate: new Date(2026, 11, 4), dateFormat: 'dd MMMM yyyy', language: { code: 'en' } },
        },
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({ savingsAccountActionData: { paymentTypeOptions: [{ id: 1, name: 'Cash' }] } }),
            snapshot: { params: { name: 'Withdrawal', savingAccountId: 74 } },
          },
        },
      ],
      declarations: [SavingsAccountTransactionsComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SavingsAccountTransactionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('uses resolved records and validates the permitted action', () => {
    expect(component.transactionType.withdrawal).toBe(true);
    expect(component.savingAccountTransactionForm.get('transactionAmount').hasError('required')).toBe(true);
    expect(component.selectedPaymentTypeName).toBe('Choose a payment type');
  });
});

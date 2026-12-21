import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { SettingsService } from 'app/settings/settings.service';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditTransactionComponent } from './edit-transaction.component';

describe('EditTransactionComponent', () => {
  let component: EditTransactionComponent;
  let fixture: ComponentFixture<EditTransactionComponent>;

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
            data: of({
              recurringDepositsAccountTransactionTemplate: {
                id: 1,
                date: '2026-12-03',
                amount: 1250,
                paymentTypeId: 1,
                currency: { code: 'NGN' },
                paymentTypeOptions: [{ id: 1, name: 'Cash' }],
              },
            }),
            snapshot: { params: { loanId: 74, savingAccountId: 74 } },
            parent: { parent: { snapshot: { params: { recurringDepositAccountId: 74 } } } },
          },
        },
      ],
      declarations: [EditTransactionComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditTransactionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('restores the transaction and toggles optional payment references', () => {
    expect(component.editTransactionForm.get('transactionAmount').value).toBe(1250);
    expect(component.editTransactionForm.get('paymentTypeId').value).toBe(1);
    component.addPaymentDetails();
    fixture.detectChanges();
    expect(component.editTransactionForm.contains('accountNumber')).toBe(true);
    component.addPaymentDetails();
    expect(component.editTransactionForm.contains('accountNumber')).toBe(false);
  });
});

import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewTransactionComponent } from './view-transaction.component';

describe('ViewTransactionComponent', () => {
  let component: ViewTransactionComponent;
  let fixture: ComponentFixture<ViewTransactionComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [ViewTransactionComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              recurringDepositsAccountTransaction: {
                id: 12,
                amount: 1250,
                date: [2026, 12, 1],
                reversed: false,
                manuallyReversed: false,
                type: { id: 2, value: 'Repayment', repayment: true },
                transactionType: { id: 1, value: 'Deposit' },
                currency: { code: 'NGN', name: 'Nigerian Naira', displayLabel: 'Nigerian Naira' },
              },
            }),
            snapshot: { params: { clientId: '46', loanId: '74' } },
            parent: { snapshot: { params: { recurringDepositAccountId: '79' } } },
          },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewTransactionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('displays the resolved record', () => {
    expect(fixture.nativeElement.textContent).toContain('1,250.00');
  });
});

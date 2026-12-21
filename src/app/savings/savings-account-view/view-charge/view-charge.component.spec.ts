import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewChargeComponent } from './view-charge.component';

describe('ViewChargeComponent', () => {
  let component: ViewChargeComponent;
  let fixture: ComponentFixture<ViewChargeComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [ViewChargeComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              savingsAccountCharge: {
                id: 2,
                name: 'Synthetic charge',
                accountId: 63,
                loanId: 74,
                clientId: 46,
                amount: 1250,
                amountOutstanding: 1250,
                amountPaid: 0,
                amountWaived: 0,
                isPaid: false,
                isWaived: false,
                chargeCalculationType: { value: 'Flat' },
                chargeTimeType: { value: 'Specified due date' },
                currency: { code: 'NGN', name: 'Nigerian Naira' },
                clientTransactionDatas: [],
              },
              savingsAccountData: { id: 63, status: { value: 'Active' } },
            }),
            snapshot: { params: { clientId: '46', loanId: '74' } },
            parent: { snapshot: { params: { recurringDepositAccountId: '79' } } },
          },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewChargeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('displays the resolved record', () => {
    expect(fixture.nativeElement.textContent).toContain('Synthetic charge');
  });
});

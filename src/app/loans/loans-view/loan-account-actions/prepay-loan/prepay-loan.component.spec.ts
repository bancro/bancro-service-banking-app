import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PrepayLoanComponent } from './prepay-loan.component';

describe('PrepayLoanComponent', () => {
  let component: PrepayLoanComponent;
  let fixture: ComponentFixture<PrepayLoanComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [PrepayLoanComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PrepayLoanComponent);
    component = fixture.componentInstance;
    component.dataObject = {
      amount: 1250,
      currency: { code: 'NGN' },
      principalPortion: 1200,
      interestPortion: 50,
      feeChargesPortion: 0,
      penaltyChargesPortion: 0,
      paymentTypeOptions: [],
    };
    fixture.detectChanges();
  });

  it('renders the supplied loan action template', () => {
    expect(component.prepayLoanForm.get('transactionAmount').value).toBe(1250);
  });
});

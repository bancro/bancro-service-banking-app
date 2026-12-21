import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RecoveryRepaymentComponent } from './recovery-repayment.component';

describe('RecoveryRepaymentComponent', () => {
  let component: RecoveryRepaymentComponent;
  let fixture: ComponentFixture<RecoveryRepaymentComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [RecoveryRepaymentComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RecoveryRepaymentComponent);
    component = fixture.componentInstance;
    component.dataObject = { amount: 1250, date: [2026, 12, 1], paymentTypeOptions: [] };
    fixture.detectChanges();
  });

  it('renders the supplied loan action template', () => {
    expect(component.recoveryRepaymentLoanForm.get('transactionAmount').value).toBe(1250);
  });
});

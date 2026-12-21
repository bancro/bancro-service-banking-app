import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { AuthenticationService } from '../../../../core/authentication/authentication.service';
import { SharedModule } from '../../../../shared/shared.module';
import { GeneralTabComponent } from './general-tab.component';

describe('Native loan product detail', () => {
  let fixture: ComponentFixture<GeneralTabComponent>;
  beforeEach(waitForAsync(() => {
    const option = { id: 1, value: 'Test option' };
    const product = {
      name: 'Personal Loan',
      shortName: 'PSL',
      principal: 50000,
      minPrincipal: 3000,
      maxPrincipal: 500000,
      currency: { name: 'Nigerian Naira', decimalPlaces: 2, inMultiplesOf: 0 },
      allowAttributeOverrides: {},
      repaymentStartDateType: option,
      amortizationType: option,
      interestCalculationPeriodType: option,
      interestRateFrequencyType: option,
      interestType: option,
      daysInMonthType: option,
      daysInYearType: option,
      repaymentFrequencyType: option,
      accountingRule: option,
      numberOfRepayments: 1,
      principalVariationsForBorrowerCycle: [
        { valueConditionType: option, borrowerCycleNumber: 2, minValue: 3000, defaultValue: 50000, maxValue: 500000 },
      ],
      charges: [
        {
          name: 'Setup fee',
          currency: { code: 'NGN' },
          penalty: false,
          chargeCalculationType: option,
          amount: 50,
          chargeTimeType: option,
        },
      ],
    };
    TestBed.configureTestingModule({
      declarations: [GeneralTabComponent],
      imports: [SharedModule],
      providers: [
        { provide: ActivatedRoute, useValue: { data: of({ loanProduct: product }) } },
        {
          provide: AuthenticationService,
          useValue: { getCredentials: () => ({ permissions: ['UPDATE_LOANPRODUCT'] }) },
        },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));
  it('renders native grouped details and retains conditional loan-cycle and charge tables', () => {
    fixture = TestBed.createComponent(GeneralTabComponent);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('mat-divider, table[mat-table], button[mat-raised-button]')).toBeNull();
    expect(page.querySelector('.product-header').textContent).toContain('Personal Loan');
    expect(page.querySelectorAll('.product-section').length).toBeGreaterThan(10);
    expect(page.textContent).toContain('Principal by loan cycle');
    expect(page.textContent).toContain('Setup fee');
    expect(page.querySelectorAll('table tbody tr').length).toBe(2);
  });
});

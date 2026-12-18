import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { SettingsService } from 'app/settings/settings.service';
import { AccountDetailsComponent } from './account-details.component';

describe('AccountDetailsComponent resolved account tab', () => {
  let fixture: ComponentFixture<AccountDetailsComponent>;
  let model: any;
  let route: any;
  beforeEach(async () => {
    model = {
      transactionProcessingStrategyName: 'Reviewed repayment strategy',
      numberOfRepayments: 12,
      repaymentEvery: 1,
      repaymentFrequencyType: { value: 'Months' },
      amortizationType: { value: 'Equal installments' },
      isEqualAmortization: false,
      annualInterestRate: 10,
      interestRatePerPeriod: 10,
      interestRateFrequencyType: { value: 'Per year' },
      interestType: { value: 'Flat' },
      interestCalculationPeriodType: { value: 'Same as repayment' },
      timeline: {},
      daysInYearType: { value: '365 days' },
      daysInMonthType: { value: 'Actual' },
    };
    route = { parent: { data: of({ loanDetailsData: model }) } };
    await TestBed.configureTestingModule({
      declarations: [AccountDetailsComponent],
      providers: [
        { provide: ActivatedRoute, useValue: route },
        { provide: SettingsService, useValue: { language: { code: 'en' }, decimals: 2, dateFormat: 'dd MMMM yyyy' } },
      ],
    }).compileComponents();
  });
  function render() {
    fixture = TestBed.createComponent(AccountDetailsComponent);
    fixture.detectChanges();
  }
  it('renders populated data supplied by the parent account route', () => {
    render();
    expect(fixture.nativeElement.textContent).toContain('Reviewed repayment strategy');
  });
  it('distinguishes missing values from explicit zero and false', () => {
    model.graceOnPrincipalPayment = 0;
    render();
    expect(fixture.nativeElement.textContent).toContain('Not provided');
    const items: Array<HTMLElement> = Array.from(fixture.nativeElement.querySelectorAll('.detail-item'));
    expect(items.find((x) => x.textContent.includes('Grace: On Principal Payment')).textContent).toContain('0');
    expect(items.find((x) => x.textContent.includes('Equal Amortization')).textContent).toContain('No');
  });
});

import { TestBed } from '@angular/core/testing';
import { SettingsService } from 'app/settings/settings.service';
import { FixedDepositAccountInterestRateChartStepComponent } from './fixed-deposit-account-interest-rate-chart-step/fixed-deposit-account-interest-rate-chart-step.component';
import { FixedDepositAccountPreviewStepComponent } from './fixed-deposit-account-preview-step/fixed-deposit-account-preview-step.component';

describe('Fixed deposit form interest bands', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FixedDepositAccountInterestRateChartStepComponent, FixedDepositAccountPreviewStepComponent],
      providers: [
        { provide: SettingsService, useValue: { language: { code: 'en' }, decimals: 2, dateFormat: 'yyyy-MM-dd' } },
      ],
    }).compileComponents();
  });
  for (const component of [
    FixedDepositAccountInterestRateChartStepComponent,
    FixedDepositAccountPreviewStepComponent,
  ] as any[]) {
    it('renders unrestricted and zero-bounded bands in ' + component.name, () => {
      const fixture = TestBed.createComponent<any>(component);
      const model = fixture.componentInstance;
      const rows: any[] = [
        { fromPeriod: 1, periodType: { value: 'Days' }, annualInterestRate: 12, incentives: [] },
        {
          fromPeriod: 1,
          toPeriod: 30,
          periodType: { value: 'Days' },
          amountRangeFrom: 0,
          amountRangeTo: 0,
          annualInterestRate: 12,
          incentives: [],
        },
      ];
      model.fixedDepositsAccountTemplate = { productOptions: [] };
      model.fixedDepositAccountData = { charges: [] };
      model.fixedDepositsAccountProductTemplate = {
        currency: { code: 'NGN' },
        fieldOfficerOptions: [],
        periodFrequencyTypeOptions: [],
        interestCompoundingPeriodTypeOptions: [],
        interestPostingPeriodTypeOptions: [],
        interestCalculationTypeOptions: [],
        interestCalculationDaysInYearTypeOptions: [],
        accountChart: { fromDate: [2026, 1, 1], chartSlabs: rows },
      };
      model.interestRateChartData = rows;
      fixture.detectChanges();
      const text = fixture.nativeElement.textContent;
      expect(text).toContain('1+');
      expect(text).toContain('All amounts');
      expect(text).toContain('0.00–0.00');
    });
  }
});

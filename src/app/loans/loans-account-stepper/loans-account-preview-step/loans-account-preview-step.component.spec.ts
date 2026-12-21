import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CdkStepper } from '@angular/cdk/stepper';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { Subject } from 'rxjs';
import { SharedModule } from '../../../shared/shared.module';
import { SettingsService } from '../../../settings/settings.service';
import { LoansService } from '../../loans.service';
import { LoansAccountPreviewStepComponent } from './loans-account-preview-step.component';

describe('Loan booking interest summary', () => {
  let fixture: ComponentFixture<LoansAccountPreviewStepComponent>;
  let component: LoansAccountPreviewStepComponent;
  let service: any;
  let response: Subject<any>;
  const totals = {
    totalPrincipalExpected: 1000,
    totalInterestCharged: 25.11,
    totalFeeChargesCharged: 2,
    totalRepaymentExpected: 1027.11,
  };
  beforeEach(async () => {
    response = new Subject<any>();
    service = {
      buildLoanRequestPayload: jasmine.createSpy().and.callFake((loan: any) => ({ ...loan })),
      calculateLoanSchedule: jasmine.createSpy().and.callFake(() => response),
    };
    await TestBed.configureTestingModule({
      imports: [SharedModule, RouterTestingModule, NoopAnimationsModule],
      declarations: [LoansAccountPreviewStepComponent],
      providers: [
        { provide: LoansService, useValue: service },
        { provide: SettingsService, useValue: { language: { code: 'en' }, dateFormat: 'yyyy-MM-dd', decimals: '2' } },
        { provide: CdkStepper, useValue: { previous: () => {} } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(LoansAccountPreviewStepComponent);
    component = fixture.componentInstance;
    component.loansAccountTemplate = { clientId: 1115, productOptions: [], transactionProcessingStrategyOptions: [] };
    component.loansAccountProductTemplate = {
      currency: { code: 'NGN', decimalPlaces: 2 },
      overdueCharges: [],
      interestRatePerPeriod: 9,
      interestRateFrequencyType: { value: 'Per month' },
      interestTypeOptions: [{ id: 0, value: 'Declining Balance' }],
      interestCalculationPeriodTypeOptions: [{ id: 0, value: 'Daily' }],
    };
    component.loansAccount = {
      loanTermFrequency: 4,
      loanTermFrequencyType: 2,
      repaymentEvery: 1,
      repaymentFrequencyType: 2,
      principalAmount: 1000,
      interestRatePerPeriod: 1,
      interestType: 0,
      interestCalculationPeriodType: 0,
      charges: [],
      collateral: [],
      disbursementData: [],
    };
    component.active = true;
    component.ngOnChanges();
    fixture.detectChanges();
  });
  it('shows the selected product repayment strategy even when the generic template has no options', () => {
    component.loansAccount.transactionProcessingStrategyCode = 'creocore-unique';
    component.loansAccountProductTemplate.transactionProcessingStrategyOptions = [
      { code: 'creocore-unique', name: 'Creocore Unique' },
    ];
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Creocore Unique');
  });
  it('keeps an unknown strategy code visible rather than showing an empty summary', () => {
    component.loansAccount.transactionProcessingStrategyCode = 'custom-strategy';
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('custom-strategy');
  });
  const content = (selector: string) => fixture.nativeElement.querySelector(selector)?.textContent;
  it('uses the entered rate, its percent sign, period and zero-valued basis enum', () => {
    expect(content('.preview-interest-summary')).toContain('1%');
    expect(content('.preview-interest-summary')).toContain('Per month');
    expect(content('.preview-interest-summary')).toContain('Declining Balance');
    expect(content('.preview-interest-summary')).not.toContain('9%');
  });
  it('renders backend interest and repayment totals with grouping and currency precision', () => {
    response.next(totals);
    fixture.detectChanges();
    expect(content('.booking-totals')).toContain('25.11');
    expect(content('.booking-totals')).toContain('1,027.11');
    expect(component.summary).toEqual(totals);
  });
  it('keeps zero interest visible and distinguishes an unavailable rate', () => {
    component.loansAccount.interestRatePerPeriod = 0;
    component.ngOnChanges();
    response.next({ ...totals, totalInterestCharged: 0 });
    fixture.detectChanges();
    expect(content('.preview-interest-summary')).toContain('0%');
    expect(content('.booking-totals')).toContain('0.00');
    component.loansAccount.interestRatePerPeriod = ' ';
    fixture.detectChanges();
    expect(content('.preview-interest-summary')).toContain('Rate not provided');
  });
  it('does not recalculate for equivalent form objects during change detection', () => {
    component.loansAccount = { ...component.loansAccount };
    component.ngOnChanges();
    expect(service.calculateLoanSchedule).toHaveBeenCalledTimes(1);
  });
  it('invalidates stale totals when terms change and waits until Preview is active', () => {
    response.next(totals);
    component.active = false;
    component.loansAccount.principalAmount = 2000;
    component.ngOnChanges();
    expect(component.summary).toBeNull();
    expect(service.calculateLoanSchedule).toHaveBeenCalledTimes(1);
    component.active = true;
    component.ngOnChanges();
    expect(service.calculateLoanSchedule).toHaveBeenCalledTimes(2);
    expect(service.calculateLoanSchedule.calls.mostRecent().args[0].principalAmount).toBe(2000);
  });
  it('unsubscribes stale calculations so an older response cannot replace the new totals', () => {
    const old = response;
    response = new Subject<any>();
    component.loansAccount.principalAmount = 2000;
    component.ngOnChanges();
    old.next(totals);
    expect(component.summary).toBeNull();
    response.next({ ...totals, totalPrincipalExpected: 2000 });
    expect(component.summary.totalPrincipalExpected).toBe(2000);
  });
  it('blocks Submit while calculating or when complete totals are missing', () => {
    const button = () =>
      [...fixture.nativeElement.querySelectorAll('button')].find((item: any) =>
        item.textContent.includes('Submit'),
      ) as HTMLButtonElement;
    expect(button().disabled).toBe(true);
    response.next({ totalInterestCharged: 1 });
    fixture.detectChanges();
    expect(button().disabled).toBe(true);
    expect(content('[role=alert]')).toContain('complete totals');
  });
  it('preserves entered values and displays field context on calculation failure without retry loops', () => {
    const before = JSON.stringify(component.loansAccount);
    response.error({ error: { errors: [{ parameterName: 'expectedDisbursementDate' }] } });
    component.ngOnChanges();
    fixture.detectChanges();
    expect(content('[role=alert]')).toContain('expectedDisbursementDate');
    expect(JSON.stringify(component.loansAccount)).toBe(before);
    expect(service.calculateLoanSchedule).toHaveBeenCalledTimes(1);
  });
  it('allows an explicit retry and emits booking only after successful calculation', () => {
    response.error({});
    response = new Subject<any>();
    component.calculateSummary();
    response.next(totals);
    fixture.detectChanges();
    const submitted = spyOn(component.submit, 'emit');
    const button = [...fixture.nativeElement.querySelectorAll('button')].find((item: any) =>
      item.textContent.includes('Submit'),
    ) as HTMLButtonElement;
    expect(button.disabled).toBe(false);
    button.click();
    expect(submitted).toHaveBeenCalledTimes(1);
  });
  it('respects zero and three decimal currencies', () => {
    component.loansAccountProductTemplate.currency.decimalPlaces = 0;
    expect(component.summaryPrecision).toBe('1.0-0');
    component.loansAccountProductTemplate.currency.decimalPlaces = 3;
    expect(component.summaryPrecision).toBe('1.3-3');
  });
  it('cleans up an outstanding calculation on destroy', () => {
    expect(response.observers.length > 0).toBe(true);
    component.ngOnDestroy();
    expect(response.observers.length > 0).toBe(false);
  });
});

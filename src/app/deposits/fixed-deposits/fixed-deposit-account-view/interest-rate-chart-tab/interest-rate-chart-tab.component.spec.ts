import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { SettingsService } from 'app/settings/settings.service';
import { InterestRateChartTabComponent } from './interest-rate-chart-tab.component';

describe('InterestRateChartTabComponent resolved account tab', () => {
  let fixture: ComponentFixture<InterestRateChartTabComponent>;
  let model: any;
  let route: any;
  beforeEach(async () => {
    model = {
      accountChart: {
        chartSlabs: [
          {
            id: 1,
            fromPeriod: 1,
            toPeriod: 12,
            periodType: { value: 'Months' },
            amountRangeFrom: 0,
            amountRangeTo: 10000,
            annualInterestRate: 8,
            description: 'Reviewed rate band',
            incentives: [],
          },
        ],
      },
    };
    route = { parent: { data: of({ fixedDepositsAccountData: model }) } };
    await TestBed.configureTestingModule({
      declarations: [InterestRateChartTabComponent],
      providers: [
        { provide: ActivatedRoute, useValue: route },
        { provide: SettingsService, useValue: { language: { code: 'en' }, decimals: 2, dateFormat: 'dd MMMM yyyy' } },
      ],
    }).compileComponents();
  });
  function render() {
    fixture = TestBed.createComponent(InterestRateChartTabComponent);
    fixture.detectChanges();
  }
  it('renders populated data supplied by the parent account route', () => {
    render();
    expect(fixture.nativeElement.textContent).toContain('Reviewed rate band');
  });
  it('renders open-ended periods and unrestricted amount bands clearly', () => {
    model.accountChart.chartSlabs[0].toPeriod = null;
    model.accountChart.chartSlabs[0].amountRangeTo = null;
    render();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('1+');
    expect(text).toContain('All amounts');
  });
  it('keeps a zero upper limit and a positive open lower band distinct', () => {
    model.accountChart.chartSlabs[0].amountRangeTo = 0;
    render();
    expect(fixture.nativeElement.textContent).not.toContain('All amounts');
    fixture.destroy();
    model.accountChart.chartSlabs[0].amountRangeFrom = 500;
    model.accountChart.chartSlabs[0].amountRangeTo = null;
    render();
    expect(fixture.nativeElement.textContent).toContain('500.00+');
  });
  it('renders an empty account section without a route or data error', () => {
    model.accountChart.chartSlabs = [];
    route.parent.data = of({ fixedDepositsAccountData: model });
    render();
    expect(fixture.nativeElement.querySelectorAll('tr.mat-row').length).toBe(0);
  });
  it('expands and collapses the selected incentive panel', () => {
    render();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    button.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.expandChartSlabIndex).toBe(0);
    expect(button.textContent).toContain('Hide Incentives');
    button.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.expandChartSlabIndex).toBeNull();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { SettingsService } from 'app/settings/settings.service';
import { FloatingInterestRatesComponent } from './floating-interest-rates.component';

describe('FloatingInterestRatesComponent resolved account tab', () => {
  let fixture: ComponentFixture<FloatingInterestRatesComponent>;
  let model: any;
  let route: any;
  beforeEach(async () => {
    model = { interestRatesPeriods: [{ fromDate: [2026, 12, 7], effectiveInterestRate: 7.25 }] };
    route = { parent: { data: of({ loanDetailsData: model }) } };
    await TestBed.configureTestingModule({
      declarations: [FloatingInterestRatesComponent],
      providers: [
        { provide: ActivatedRoute, useValue: route },
        { provide: SettingsService, useValue: { language: { code: 'en' }, decimals: 2, dateFormat: 'dd MMMM yyyy' } },
      ],
    }).compileComponents();
  });
  function render() {
    fixture = TestBed.createComponent(FloatingInterestRatesComponent);
    fixture.detectChanges();
  }
  it('renders populated data supplied by the parent account route', () => {
    render();
    expect(fixture.nativeElement.textContent).toContain('7.25');
  });
  it('renders an empty account section without a route or data error', () => {
    model.interestRatesPeriods = [];
    route.parent.data = of({ loanDetailsData: model });
    render();
    expect(fixture.nativeElement.querySelectorAll('tr.mat-row').length).toBe(0);
  });
});

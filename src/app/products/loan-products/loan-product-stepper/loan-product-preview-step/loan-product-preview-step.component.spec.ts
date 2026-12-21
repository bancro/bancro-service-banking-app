import { ActivatedRoute, Router } from '@angular/router';
import { ProductsModule } from 'app/products/products.module';
import { productRegressionRoute, initializeProductInputs } from 'app/products/product-regression-fixture';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LoanProductPreviewStepComponent } from './loan-product-preview-step.component';

describe('LoanProductPreviewStepComponent', () => {
  let component: LoanProductPreviewStepComponent;
  let fixture: ComponentFixture<LoanProductPreviewStepComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ProductsModule],
      providers: [
        { provide: ActivatedRoute, useFactory: productRegressionRoute, deps: [Router] },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: ['ALL_FUNCTIONS'] }) } },
        {
          provide: SettingsService,
          useValue: {
            language: { code: 'en' },
            dateFormat: 'dd MMMM yyyy',
            decimals: 2,
            businessDate: new Date(2026, 11, 8),
          },
        },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LoanProductPreviewStepComponent);
    component = fixture.componentInstance;
    initializeProductInputs(component, 'loan');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent.trim().length).toBeGreaterThan(0);
  });
  it('shows the interest percentage, zero minimum and named installment basis', () => {
    component.loanProduct = {
      ...component.loanProduct,
      interestRatePerPeriod: 2,
      minInterestRatePerPeriod: 0,
      maxInterestRatePerPeriod: 5,
      interestRateFrequencyType: 2,
      repaymentStartDateType: 1,
      isLinkedToFloatingInterestRates: false,
    };
    component.loanProductsTemplate = {
      ...component.loanProductsTemplate,
      interestRateFrequencyTypeOptions: [{ id: 2, value: 'Per month' }],
      repaymentStartDateTypeOptions: [{ id: 1, value: 'Disbursement date' }],
    };
    fixture.detectChanges();
    const content = fixture.nativeElement.textContent;
    expect(content).toContain('2% (Min: 0%, Max: 5%) Per month');
    expect(content).toContain('Disbursement date');
  });
});

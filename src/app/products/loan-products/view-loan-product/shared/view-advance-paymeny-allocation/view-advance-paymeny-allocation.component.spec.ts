import { ActivatedRoute, Router } from '@angular/router';
import { ProductsModule } from 'app/products/products.module';
import { productRegressionRoute, initializeProductInputs } from 'app/products/product-regression-fixture';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewAdvancePaymenyAllocationComponent } from './view-advance-paymeny-allocation.component';

describe('ViewAdvancePaymenyAllocationComponent', () => {
  let component: ViewAdvancePaymenyAllocationComponent;
  let fixture: ComponentFixture<ViewAdvancePaymenyAllocationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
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

    fixture = TestBed.createComponent(ViewAdvancePaymenyAllocationComponent);
    component = fixture.componentInstance;
    component.paymentAllocation = {
      transactionType: 'DEFAULT',
      paymentAllocationOrder: [],
      futureInstallmentAllocationRule: 'NEXT_INSTALLMENT',
    };
    component.advancePaymentAllocationData = {
      transactionTypes: [],
      allocationTypes: [],
      futureInstallmentAllocationRules: [],
    };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent.trim().length).toBeGreaterThan(0);
  });
});

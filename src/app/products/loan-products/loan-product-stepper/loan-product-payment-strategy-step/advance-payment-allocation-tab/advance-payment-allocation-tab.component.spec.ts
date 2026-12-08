import { ActivatedRoute, Router } from '@angular/router';
import { ProductsModule } from 'app/products/products.module';
import { productRegressionRoute } from 'app/products/product-regression-fixture';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdvancePaymentAllocationTabComponent } from './advance-payment-allocation-tab.component';

describe('AdvancePaymentAllocationTabComponent', () => {
  let component: AdvancePaymentAllocationTabComponent;
  let fixture: ComponentFixture<AdvancePaymentAllocationTabComponent>;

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
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            entityType: 1,
            chartTemplate: {
              entityTypeOptions: [{ id: 1, value: 'Client' }],
              attributeNameOptions: [],
              conditionTypeOptions: [],
              incentiveTypeOptions: [],
            },
          },
        },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();

    fixture = TestBed.createComponent(AdvancePaymentAllocationTabComponent);
    component = fixture.componentInstance;
    component.advancedPaymentAllocation = {
      transaction: { code: 'DEFAULT', value: 'Default' },
      paymentAllocationOrder: [],
      futureInstallmentAllocationRule: { code: 'NEXT_INSTALLMENT', value: 'Next installment' },
      futureInstallmentAllocationRules: [{ code: 'NEXT_INSTALLMENT', value: 'Next installment' }],
    } as any;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent.trim().length).toBeGreaterThan(0);
  });
});

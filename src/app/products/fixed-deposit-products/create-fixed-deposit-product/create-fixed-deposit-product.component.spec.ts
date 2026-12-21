import { ActivatedRoute, Router } from '@angular/router';
import { ProductsModule } from 'app/products/products.module';
import { productRegressionRoute, initializeProductInputs } from 'app/products/product-regression-fixture';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateFixedDepositProductComponent } from './create-fixed-deposit-product.component';

describe('CreateFixedDepositProductComponent', () => {
  let component: CreateFixedDepositProductComponent;
  let fixture: ComponentFixture<CreateFixedDepositProductComponent>;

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
    fixture = TestBed.createComponent(CreateFixedDepositProductComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('requires a product name before advancing', () => {
    expect(component.fixedDepositProductDetailsForm.get('name').hasError('required')).toBe(true);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent.trim().length).toBeGreaterThan(0);
  });
});

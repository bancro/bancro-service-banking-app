import { UntypedFormControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductsModule } from 'app/products/products.module';
import { productRegressionRoute, initializeProductInputs } from 'app/products/product-regression-fixture';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RecurringDepositProductChargesStepComponent } from './recurring-deposit-product-charges-step.component';

describe('RecurringDepositProductChargesStepComponent', () => {
  let component: RecurringDepositProductChargesStepComponent;
  let fixture: ComponentFixture<RecurringDepositProductChargesStepComponent>;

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
    fixture = TestBed.createComponent(RecurringDepositProductChargesStepComponent);
    component = fixture.componentInstance;
    initializeProductInputs(component, 'recurringDeposit');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent.trim().length).toBeGreaterThan(0);
  });
});

describe('Recurring deposit charge defaults', () => {
  it('treats an omitted charge list on an existing product as empty', () => {
    const component = new RecurringDepositProductChargesStepComponent(null as any);
    component.recurringDepositProductsTemplate = { id: 7 };
    component.currencyCode = new UntypedFormControl('NGN');
    component.ngOnInit();
    expect(component.chargesDataSource).toEqual([]);
    expect(component.chargeData).toEqual([]);
  });
  it('keeps editing independent of the resolved product charge list', () => {
    const charge = { id: 1 };
    const saved = [charge];
    const component = new RecurringDepositProductChargesStepComponent(null as any);
    component.recurringDepositProductsTemplate = { id: 7, charges: saved };
    component.currencyCode = new UntypedFormControl('NGN');
    component.ngOnInit();
    component.chargesDataSource.splice(0, 1);
    expect(saved).toEqual([charge]);
  });
});

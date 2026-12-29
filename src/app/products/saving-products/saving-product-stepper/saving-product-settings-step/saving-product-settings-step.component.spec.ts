import { ActivatedRoute, Router } from '@angular/router';
import { ProductsModule } from 'app/products/products.module';
import { productRegressionRoute, initializeProductInputs } from 'app/products/product-regression-fixture';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SavingProductSettingsStepComponent } from './saving-product-settings-step.component';

describe('SavingProductSettingsStepComponent', () => {
  let component: SavingProductSettingsStepComponent;
  let fixture: ComponentFixture<SavingProductSettingsStepComponent>;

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
    fixture = TestBed.createComponent(SavingProductSettingsStepComponent);
    component = fixture.componentInstance;
    initializeProductInputs(component, 'saving');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent.trim().length).toBeGreaterThan(0);
  });
  it('rejects negative opening balance and accepts zero', () => {
    const control = component.savingProductSettingsForm.get('minRequiredOpeningBalance');
    control.setValue(-100);
    expect(control.invalid).toBe(true);
    control.setValue(0);
    expect(control.valid).toBe(true);
  });
});

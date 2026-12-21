import { ActivatedRoute, Router } from '@angular/router';
import { ProductsModule } from 'app/products/products.module';
import { productRegressionRoute } from 'app/products/product-regression-fixture';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateTaxComponentComponent } from './create-tax-component.component';

describe('CreateTaxComponentComponent', () => {
  let component: CreateTaxComponentComponent;
  let fixture: ComponentFixture<CreateTaxComponentComponent>;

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
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateTaxComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent.trim().length).toBeGreaterThan(0);
  });
});

import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { DirectivesModule } from 'app/directives/directives.module';
import { SharedModule } from 'app/shared/shared.module';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { ProductsService } from '../products.service';
import { SettingsService } from 'app/settings/settings.service';

export function chargeTemplate(): any {
  const options = (ids: number[]) => ids.map((id) => ({ id, value: 'Option ' + id }));
  return {
    chargeAppliesToOptions: [
      { id: 1, value: 'Loan' },
      { id: 2, value: 'Savings' },
      { id: 3, value: 'Client' },
      { id: 4, value: 'Shares' },
    ],
    currencyOptions: [
      { code: 'NGN', name: 'Nigerian Naira', decimalPlaces: 2 },
      { code: 'JPY', name: 'Japanese Yen', decimalPlaces: 0 },
    ],
    loanChargeTimeTypeOptions: options([1, 2, 8, 9, 12]),
    savingsChargeTimeTypeOptions: options([2, 3, 5, 6, 7, 11]),
    clientChargeTimeTypeOptions: options([2]),
    shareChargeTimeTypeOptions: options([13, 14, 15]),
    loanChargeCalculationTypeOptions: options([1, 2, 3, 4, 5]),
    savingsChargeCalculationTypeOptions: options([1, 2]),
    clientChargeCalculationTypeOptions: options([1]),
    shareChargeCalculationTypeOptions: options([1, 2]),
    chargePaymetModeOptions: options([0, 1]),
    feeFrequencyOptions: options([0, 1, 2, 3]),
    taxGroupOptions: [{ id: 8, name: 'Test tax' }],
  };
}
export async function chargeFixture(component: any, data: any, permissions: string[] = ['ALL_FUNCTIONS']) {
  const service = {
    createCharge: jasmine.createSpy().and.returnValue(of({ resourceId: 90 })),
    updateCharge: jasmine.createSpy().and.returnValue(of({ resourceId: data.id })),
  };
  await TestBed.configureTestingModule({
    declarations: [component],
    imports: [DirectivesModule, SharedModule],
    providers: [
      { provide: ActivatedRoute, useValue: { data: of({ chargesTemplate: data }) } },
      { provide: ProductsService, useValue: service },
      { provide: SettingsService, useValue: { language: { code: 'en' } } },
      { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
    ],
  }).compileComponents();
  const fixture = TestBed.createComponent<any>(component);
  fixture.detectChanges();
  return { fixture, component: fixture.componentInstance, service };
}

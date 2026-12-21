import { SharedModule } from 'app/shared/shared.module';
import { UntypedFormControl } from '@angular/forms';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SavingsAccountChargesStepComponent } from './savings-account-charges-step.component';

describe('SavingsAccountChargesStepComponent', () => {
  let component: SavingsAccountChargesStepComponent;
  let fixture: ComponentFixture<SavingsAccountChargesStepComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [SavingsAccountChargesStepComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SavingsAccountChargesStepComponent);
    component = fixture.componentInstance;
    component.currencyCode = new UntypedFormControl('NGN');
    component.savingsAccountTemplate = { charges: [] };
    component.savingsAccountProductTemplate = { charges: [], chargeOptions: [] };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component.chargesDataSource).toEqual([]);
    expect(component.currencyCode.value).toBe('NGN');
  });

  it('opens the charges step before a product is selected', () => {
    component.savingsAccountProductTemplate = undefined;
    component.isChargesPatched = false;
    expect(() => component.ngOnInit()).not.toThrow();
    expect(component.chargesDataSource).toEqual([]);
  });

  it('restores account charges rather than replacing them with product defaults', () => {
    component.isChargesPatched = false;
    component.savingsAccountTemplate = { charges: [{ id: 90, chargeId: 7, amount: 125 }] };
    component.savingsAccountProductTemplate = { charges: [{ id: 8, amount: 200 }] };
    component.ngOnInit();
    expect(component.chargesDataSource).toEqual([{ id: 7, chargeId: 7, amount: 125 }]);
    component.savingsAccountProductTemplate = { charges: [{ id: 8, amount: 200 }] };
    component.ngOnChanges();
    expect(component.chargesDataSource).toEqual([{ id: 8, amount: 200 }]);
  });
});

import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SimpleChange } from '@angular/core';

import { LoansAccountChargesStepComponent } from './loans-account-charges-step.component';

describe('LoansAccountChargesStepComponent', () => {
  let component: LoansAccountChargesStepComponent;
  let fixture: ComponentFixture<LoansAccountChargesStepComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [LoansAccountChargesStepComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LoansAccountChargesStepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('keeps edited charges when form validity changes', () => {
    component.loansAccountProductTemplate = { charges: [{ chargeId: 1, amount: 10 }] };
    component.ngOnChanges({
      loansAccountProductTemplate: new SimpleChange(null, component.loansAccountProductTemplate, false),
    });
    component.chargesDataSource = [{ id: 1, amount: 42.5 }];
    component.ngOnChanges({ loansAccountFormValid: new SimpleChange(false, true, false) });
    expect(component.chargesDataSource).toEqual([{ id: 1, amount: 42.5 }]);
  });
});

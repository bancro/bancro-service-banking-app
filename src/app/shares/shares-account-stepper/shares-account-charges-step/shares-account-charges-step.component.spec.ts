import { SharedModule } from 'app/shared/shared.module';
import { UntypedFormControl } from '@angular/forms';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SharesAccountChargesStepComponent } from './shares-account-charges-step.component';

describe('SharesAccountChargesStepComponent', () => {
  let component: SharesAccountChargesStepComponent;
  let fixture: ComponentFixture<SharesAccountChargesStepComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [SharesAccountChargesStepComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SharesAccountChargesStepComponent);
    component = fixture.componentInstance;
    component.currencyCode = new UntypedFormControl('NGN');
    component.sharesAccountTemplate = { charges: [] };
    component.sharesAccountProductTemplate = { charges: [], chargeOptions: [] };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component.chargesDataSource).toEqual([]);
    expect(component.currencyCode.value).toBe('NGN');
  });
});

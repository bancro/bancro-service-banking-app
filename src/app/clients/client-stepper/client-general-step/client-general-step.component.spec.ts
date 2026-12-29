import { SharedModule } from 'app/shared/shared.module';
import { SettingsService } from 'app/settings/settings.service';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientGeneralStepComponent } from './client-general-step.component';

describe('ClientGeneralStepComponent', () => {
  let component: ClientGeneralStepComponent;
  let fixture: ComponentFixture<ClientGeneralStepComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      providers: [
        {
          provide: SettingsService,
          useValue: { businessDate: new Date(2026, 11, 4), dateFormat: 'dd MMMM yyyy', language: { code: 'en' } },
        },
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            context: 'Add',
            options: {
              relationshipIdOptions: [],
              genderIdOptions: [],
              professionIdOptions: [],
              maritalStatusIdOptions: [],
            },
          },
        },
      ],
      declarations: [ClientGeneralStepComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ClientGeneralStepComponent);
    component = fixture.componentInstance;
    component.clientTemplate = {
      officeOptions: [{ id: 1, name: 'Head Office' }],
      clientLegalFormOptions: [
        { id: 1, value: 'Person' },
        { id: 2, value: 'Entity' },
      ],
    };
    fixture.detectChanges();
  });

  it('rejects alphabetic phones and inconsistent names on the real form', () => {
    const form = component.createClientForm;
    form.get('mobileNo').setValue('080abc123');
    expect(form.get('mobileNo').invalid).toBe(true);
    form.get('mobileNo').setValue('+2348012345678');
    expect(form.get('mobileNo').valid).toBe(true);
    for (const field of ['firstname', 'lastname']) {
      form.get(field).setValue('Ada123');
      expect(form.get(field).invalid).toBe(true);
      form.get(field).setValue('O\'Neill');
      expect(form.get(field).valid).toBe(true);
    }
  });
  it('initializes supplied choices and preserves required-field validation', () => {
    expect(component.createClientForm.get('firstname').hasError('required')).toBe(true);
    component.createClientForm.get('legalFormId').setValue(2);
    fixture.detectChanges();
    expect(component.createClientForm.contains('firstname')).toBe(false);
    expect(component.createClientForm.get('clientNonPersonDetails.constitutionId').hasError('required')).toBe(true);
  });
  it('blocks active corporate creation and explains the pending onboarding route', () => {
    const form = component.createClientForm;
    form.get('legalFormId').setValue(2);
    form.get('active').setValue(true);
    fixture.detectChanges();
    expect(form.hasError('corporatePartyRequired')).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Pending');
    form.get('active').setValue(false);
    expect(form.hasError('corporatePartyRequired')).toBe(false);
  });
  it('rejects expiry before incorporation and accepts a corrected date', () => {
    const form = component.createClientForm;
    form.get('legalFormId').setValue(2);
    form.get('dateOfBirth').setValue(new Date(2026, 0, 10));
    form.get('clientNonPersonDetails.incorpValidityTillDate').setValue(new Date(2026, 0, 9));
    expect(form.hasError('incorporationDates')).toBe(true);
    form.get('clientNonPersonDetails.incorpValidityTillDate').setValue(new Date(2027, 0, 10));
    expect(form.hasError('incorporationDates')).toBe(false);
  });
});

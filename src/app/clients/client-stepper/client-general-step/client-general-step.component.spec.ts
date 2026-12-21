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

  it('initializes supplied choices and preserves required-field validation', () => {
    expect(component.createClientForm.get('firstname').hasError('required')).toBe(true);
    component.createClientForm.get('legalFormId').setValue(2);
    fixture.detectChanges();
    expect(component.createClientForm.contains('firstname')).toBe(false);
    expect(component.createClientForm.get('clientNonPersonDetails.constitutionId').hasError('required')).toBe(true);
  });
});

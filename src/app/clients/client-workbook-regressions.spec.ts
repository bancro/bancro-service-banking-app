import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of, Subject } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { SettingsService } from 'app/settings/settings.service';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { ClientsService } from './clients.service';
import { ClientGeneralStepComponent } from './client-stepper/client-general-step/client-general-step.component';
import { ClientPreviewStepComponent } from './client-stepper/client-preview-step/client-preview-step.component';
import { EditClientComponent } from './edit-client/edit-client.component';

describe('Customer workbook regressions', () => {
  let model: any;
  let service: any;
  let router: any;
  const options: any = {
    officeOptions: [{ id: 1, name: 'Head Office' }],
    staffOptions: [],
    clientLegalFormOptions: [
      { id: 1, value: 'Person' },
      { id: 2, value: 'Entity' },
    ],
    clientNonPersonConstitutionOptions: [{ id: 1, name: 'Company' }],
    clientNonPersonMainBusinessLineOptions: [{ id: 2, name: 'Services' }],
    genderOptions: [],
    clientTypeOptions: [],
    clientClassificationOptions: [],
    savingProductOptions: [],
  };
  beforeEach(async () => {
    model = {
      ...options,
      id: 1108,
      officeId: 1,
      legalForm: { id: 2 },
      fullname: 'Synthetic entity',
      active: false,
      accountNo: '000001108',
      mobileNo: '08012345678',
      timeline: { submittedOnDate: [2026, 12, 2] },
      clientNonPersonDetails: null,
    };
    service = {
      getClientWithOfficeTemplate: () => of(options),
      updateClient: jasmine.createSpy().and.returnValue(of({ resourceId: 1108 })),
    };
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [ClientGeneralStepComponent, ClientPreviewStepComponent, EditClientComponent],
      providers: [
        { provide: ActivatedRoute, useValue: { data: of({ clientDataAndTemplate: model }) } },
        { provide: ClientsService, useValue: service },
        {
          provide: SettingsService,
          useValue: {
            businessDate: new Date(2026, 11, 3),
            dateFormat: 'yyyy-MM-dd',
            language: { code: 'en' },
            decimals: 2,
          },
        },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: ['ALL_FUNCTIONS'] }) } },
      ],
    }).compileComponents();
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));
  });
  function creation(): ComponentFixture<ClientGeneralStepComponent> {
    const fixture = TestBed.createComponent(ClientGeneralStepComponent);
    fixture.componentInstance.clientTemplate = options;
    fixture.detectChanges();
    return fixture;
  }
  function edit(): ComponentFixture<EditClientComponent> {
    const fixture = TestBed.createComponent(EditClientComponent);
    fixture.detectChanges();
    return fixture;
  }
  it('keeps a leading zero and plus prefix as strings in the creation payload', () => {
    const fixture = creation();
    const phone = fixture.nativeElement.querySelector('[formControlName=mobileNo]');
    expect(phone.type).toBe('tel');
    for (const value of ['08012345678', '+2348012345678']) {
      phone.value = value;
      phone.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      expect(fixture.componentInstance.clientGeneralDetails.mobileNo).toBe(value);
    }
  });
  it('uses the corporate validity date rather than incorporation date in the creation payload', () => {
    const fixture = creation();
    const component = fixture.componentInstance;
    component.createClientForm.get('legalFormId').setValue(2);
    component.createClientForm.patchValue({
      dateOfBirth: new Date(2020, 0, 1),
      clientNonPersonDetails: { incorpValidityTillDate: new Date(2030, 5, 30) },
    });
    expect(component.clientGeneralDetails.clientNonPersonDetails.incorpValidityTillDate).toBe('2030-06-30');
    expect(component.createClientForm.get('clientNonPersonDetails.incorpValidityTillDate').value instanceof Date).toBe(
      true,
    );
  });
  it('opens imported corporate records with missing non-person details safely', () => {
    const fixture = edit();
    expect(fixture.componentInstance.editClientForm.get('clientNonPersonDetails.constitutionId').value).toBe('');
    expect(
      fixture.componentInstance.editClientForm.get('clientNonPersonDetails.constitutionId').hasError('required'),
    ).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Incorporation number');
  });
  it('restores populated corporate details and array dates', () => {
    model.clientNonPersonDetails = {
      constitution: { id: 1 },
      incorpValidityTillDate: [2030, 6, 30],
      incorpNumber: 'RC-TEST-42',
      mainBusinessLine: { id: 2 },
      remarks: 'Synthetic only',
    };
    const fixture = edit();
    const value = fixture.componentInstance.editClientForm.getRawValue();
    expect(value.clientNonPersonDetails.incorpNumber).toBe('RC-TEST-42');
    expect(value.clientNonPersonDetails.constitutionId).toBe(1);
    expect(value.clientNonPersonDetails.mainBusinessLineId).toBe(2);
    expect(value.clientNonPersonDetails.incorpValidityTillDate).toBe('2030-06-30');
  });
  it('preserves the phone string when editing and submitting', () => {
    const fixture = edit();
    const phone = fixture.nativeElement.querySelector('[formControlName=mobileNo]');
    expect(phone.type).toBe('tel');
    expect(phone.value).toBe('08012345678');
    phone.value = '08087654321';
    phone.dispatchEvent(new Event('input'));
    fixture.componentInstance.editClientForm.get('clientNonPersonDetails.constitutionId').setValue(1);
    fixture.componentInstance.submit();
    expect(service.updateClient.calls.mostRecent().args[1].mobileNo).toBe('08087654321');
  });
  it('spells incorporation correctly in the corporate preview', () => {
    const fixture = TestBed.createComponent(ClientPreviewStepComponent);
    fixture.componentInstance.clientTemplate = options;
    fixture.componentInstance.clientAddressFieldConfig = [];
    fixture.componentInstance.client = {
      legalFormId: 2,
      fullname: 'Synthetic entity',
      clientNonPersonDetails: { incorpNumber: 'RC-TEST-42' },
      familyMembers: [],
      address: [],
    };
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Incorporation Number');
    expect(fixture.nativeElement.textContent).not.toContain('Incorportation');
  });
  it('renders native controls and rejects invalid record dates while allowing future company expiry', () => {
    const fixture = edit();
    const form = fixture.componentInstance.editClientForm;
    expect(fixture.nativeElement.querySelector('mat-form-field, mat-select, mat-card, mat-datepicker')).toBeNull();
    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('Edit customer');
    form.patchValue({
      dateOfBirth: '2020-01-01',
      clientNonPersonDetails: { constitutionId: 1, incorpValidityTillDate: '2030-06-30' },
    });
    expect(form.valid).toBe(true);
    form.patchValue({ submittedOnDate: '2026-12-04' });
    fixture.componentInstance.submit();
    expect(form.hasError('dateRange')).toBe(true);
    expect(service.updateClient).not.toHaveBeenCalled();
    form.patchValue({
      submittedOnDate: '2026-12-02',
      clientNonPersonDetails: { incorpValidityTillDate: '2019-01-01' },
    });
    expect(form.hasError('dateRange')).toBe(true);
  });
  it('keeps values after server failure and prevents concurrent submissions', () => {
    const fixture = edit();
    const component = fixture.componentInstance;
    component.editClientForm.get('clientNonPersonDetails.constitutionId').setValue(1);
    const pending = new Subject<any>();
    service.updateClient.and.returnValue(pending);
    component.submit();
    component.submit();
    expect(service.updateClient.calls.count()).toBe(1);
    expect(component.saving).toBe(true);
    pending.error({ status: 400, error: { errors: [{ defaultUserMessage: 'Synthetic validation failure' }] } });
    fixture.detectChanges();
    expect(component.saving).toBe(false);
    expect(component.editClientForm.value.mobileNo).toBe('08012345678');
    expect(fixture.nativeElement.querySelector('[role=alert]').textContent).toContain('Synthetic validation failure');
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('does not navigate after a mismatched update response', () => {
    const fixture = edit();
    fixture.componentInstance.editClientForm.get('clientNonPersonDetails.constitutionId').setValue(1);
    service.updateClient.and.returnValue(of({ resourceId: 9999 }));
    fixture.componentInstance.submit();
    expect(router.navigate).not.toHaveBeenCalled();
    expect(fixture.componentInstance.saveError).toContain('did not confirm');
  });
});

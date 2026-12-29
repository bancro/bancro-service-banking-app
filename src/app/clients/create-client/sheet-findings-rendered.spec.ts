import { TestBed, ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MatSelect } from '@angular/material/select';
import { MatSelectHarness } from '@angular/material/select/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MatDatepicker } from '@angular/material/datepicker';
import { OverlayContainer } from '@angular/cdk/overlay';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { SettingsService } from 'app/settings/settings.service';
import { ClientsService } from '../clients.service';
import { CreateClientComponent } from './create-client.component';
import { OnboardingDraftsService, draftState } from './onboarding-drafts.service';
import { ClientGeneralStepComponent } from '../client-stepper/client-general-step/client-general-step.component';
import { ClientFamilyMembersStepComponent } from '../client-stepper/client-family-members-step/client-family-members-step.component';
import { ClientAddressStepComponent } from '../client-stepper/client-address-step/client-address-step.component';
import { ClientDatatableStepComponent } from '../client-stepper/client-datatable-step/client-datatable-step.component';
import { ClientPreviewStepComponent } from '../client-stepper/client-preview-step/client-preview-step.component';

describe('Sheet findings: rendered corporate onboarding', () => {
  let fixture: ComponentFixture<CreateClientComponent>;
  let drafts: any;
  const day = new Date(2026, 11, 20);
  const template: any = {
    isAddressEnabled: false,
    datatables: [],
    officeOptions: [{ id: 1, name: 'Head Office' }],
    clientLegalFormOptions: [
      { id: 1, value: 'Person' },
      { id: 2, value: 'Entity' },
    ],
    clientNonPersonConstitutionOptions: [{ id: 4, name: 'Nigeria' }],
    clientNonPersonMainBusinessLineOptions: [{ id: 5, name: 'Technology' }],
    staffOptions: [],
    genderOptions: [],
    clientTypeOptions: [],
    clientClassificationOptions: [],
    familyMemberOptions: {},
    savingProductOptions: [],
  };
  beforeEach(async () => {
    drafts = {
      list: () => of({ items: [], total: 0 }),
      get: jasmine.createSpy(),
      submissionStatus: () => of({ status: 'draft' }),
    };
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [
        CreateClientComponent,
        ClientGeneralStepComponent,
        ClientFamilyMembersStepComponent,
        ClientAddressStepComponent,
        ClientDatatableStepComponent,
        ClientPreviewStepComponent,
      ],
      providers: [
        { provide: ActivatedRoute, useValue: { data: of({ clientTemplate: template, clientAddressFieldConfig: [] }) } },
        {
          provide: SettingsService,
          useValue: { businessDate: day, dateFormat: 'dd MMMM yyyy', language: { code: 'en' } },
        },
        { provide: ClientsService, useValue: { getClientWithOfficeTemplate: () => of(template) } },
        { provide: OnboardingDraftsService, useValue: drafts },
      ],
    })
      .overrideComponent(ClientGeneralStepComponent, { set: { preserveWhitespaces: true } })
      .compileComponents();
    fixture = TestBed.createComponent(CreateClientComponent);
    fixture.detectChanges();
    await fixture.whenStable();
  });
  function enterCompany(): void {
    const form = fixture.componentInstance.clientGeneralForm;
    form.get('legalFormId').setValue(2);
    fixture.detectChanges();
    form.patchValue({
      officeId: 1,
      fullname: 'Synthetic verification company',
      clientNonPersonDetails: { constitutionId: 4, incorpNumber: 'SYNTHETIC-ONLY', mainBusinessLineId: 5 },
    });
    fixture.detectChanges();
  }
  it('renders the required company-name error in the Material field error slot', async () => {
    enterCompany();
    const name = fixture.componentInstance.clientGeneralForm.get('fullname');
    name.setValue('');
    name.markAsTouched();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const field = fixture.nativeElement.querySelector('[formControlName="fullname"]').closest('mat-form-field');
    const error = field.querySelector('.mat-mdc-form-field-error-wrapper mat-error');
    expect(error).not.toBeNull();
    expect(error.textContent.toLowerCase()).toContain('required');
  });
  it('switches Person to Entity and advances the real stepper to Preview', async () => {
    enterCompany();
    expect(fixture.componentInstance.clientGeneralForm.valid).toBe(true);
    const next: HTMLButtonElement = fixture.nativeElement.querySelector('button[matStepperNext]');
    next.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.componentInstance.stepper.selectedIndex).toBe(1);
    expect(fixture.nativeElement.querySelector('mifosx-client-preview-step').textContent).toContain(
      'Synthetic verification company',
    );
  });
  it('restores a saved Entity into a fresh Person form with real child controls', async () => {
    const c = fixture.componentInstance;
    drafts.get.and.returnValue(
      of({
        id: 'synthetic',
        revision: 2,
        title: 'Synthetic draft',
        step: 1,
        state: draftState({
          general: {
            legalFormId: 2,
            officeId: 1,
            fullname: 'Restored synthetic company',
            active: false,
            addSavings: false,
            submittedOnDate: day,
            clientNonPersonDetails: { constitutionId: 4, mainBusinessLineId: 5, incorpNumber: 'SYNTHETIC' },
          },
          family: [],
          addresses: [],
          datatables: {},
        }),
      }),
    );
    c.draftChoice = { id: 'synthetic' };
    c.resumeDraft();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(c.draftError).toBe('');
    expect(c.clientGeneralForm.get('fullname').value).toBe('Restored synthetic company');
    expect(c.stepper.selectedIndex).toBe(1);
  });
  it('closes company constitution and activation date overlays and allows further editing', async () => {
    enterCompany();
    const form = fixture.componentInstance.clientGeneralForm;
    const constitution = fixture.debugElement
      .queryAll(By.directive(MatSelect))
      .find((item) => item.attributes.formControlName === 'constitutionId').componentInstance as MatSelect;
    const select = await TestbedHarnessEnvironment.loader(fixture).getHarness(
      MatSelectHarness.with({ selector: '[formControlName="constitutionId"]' }),
    );
    await select.open();
    const choices = await select.getOptions();
    expect(choices.length).toBe(1);
    await choices[0].click();
    const overlay = TestBed.inject(OverlayContainer).getContainerElement();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(constitution.panelOpen).toBe(false);
    form.get('active').setValue(true);
    form.get('activationDate').setValue(day);
    fixture.detectChanges();
    const field = fixture.debugElement
      .queryAll(By.css('mat-form-field'))
      .find((item) => !!item.nativeElement.querySelector('[formControlName=activationDate]'));
    const picker = field.query(By.directive(MatDatepicker)).componentInstance as MatDatepicker<Date>;
    (field.nativeElement.querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(picker.opened).toBe(true);
    picker.select(day);
    picker.close();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(picker.opened).toBe(false);
    expect(overlay.querySelector('.cdk-overlay-backdrop-showing')).toBeNull();
    const name: HTMLInputElement = fixture.nativeElement.querySelector('[formControlName=fullname]');
    name.value = 'Edited synthetic company';
    name.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(form.get('fullname').value).toBe('Edited synthetic company');
    expect(form.errors).toEqual({ corporatePartyRequired: true });
    expect(form.valid).toBe(false);
    form.get('active').setValue(false);
    fixture.detectChanges();
    expect(form.valid).toBe(true);
  });
});

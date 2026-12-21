import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientPreviewStepComponent } from './client-preview-step.component';

describe('ClientPreviewStepComponent', () => {
  let component: ClientPreviewStepComponent;
  let fixture: ComponentFixture<ClientPreviewStepComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [ClientPreviewStepComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ClientPreviewStepComponent);
    component = fixture.componentInstance;
    component.clientTemplate = {
      clientLegalFormOptions: [{ id: 1, value: 'Person' }],
      isAddressEnabled: false,
      familyMemberOptions: {},
    };
    component.clientAddressFieldConfig = [];
    component.client = { legalFormId: 1, firstname: 'Synthetic', lastname: 'Preview', familyMembers: [] };
    fixture.detectChanges();
  });

  it('renders the supplied application preview', () => {
    expect(fixture.nativeElement.textContent).toContain('Synthetic');
  });
});

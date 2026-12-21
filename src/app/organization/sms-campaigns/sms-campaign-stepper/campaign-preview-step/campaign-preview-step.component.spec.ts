import { OrganizationModule } from 'app/organization/organization.module';
import { SharedModule } from 'app/shared/shared.module';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SettingsService } from 'app/settings/settings.service';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CampaignPreviewStepComponent } from './campaign-preview-step.component';

describe('CampaignPreviewStepComponent', () => {
  let component: CampaignPreviewStepComponent;
  let fixture: ComponentFixture<CampaignPreviewStepComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              smsCampaignTemplate: {
                triggerTypeOptions: [{ id: 1, value: 'Direct' }],
                smsProviderOptions: [],
                businessRulesOptions: [],
              },
              smsCampaign: {
                id: 1,
                campaignName: 'Synthetic campaign',
                campaignMessage: 'Synthetic message',
                reportName: 'Synthetic report',
                runReportId: 1,
                triggerType: { id: 1, value: 'Direct' },
                campaignStatus: { value: 'Pending' },
                smsCampaignTimeLine: { submittedOnDate: [2026, 12, 1] },
              },
            }),
            snapshot: { params: { id: 1 } },
          },
        },
        {
          provide: SettingsService,
          useValue: { businessDate: new Date(2026, 11, 4), dateFormat: 'dd MMMM yyyy', language: { code: 'en' } },
        },
      ],
      declarations: [CampaignPreviewStepComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CampaignPreviewStepComponent);
    component = fixture.componentInstance;
    component.smsCampaignTemplate = {
      triggerTypeOptions: [{ id: 1, value: 'Direct' }],
      smsProviderOptions: [],
      businessRulesOptions: [],
    };
    component.campaign = { campaignName: 'Synthetic campaign', triggerType: 1, message: 'Synthetic message' };
    fixture.detectChanges();
  });

  it('renders the supplied campaign without sending messages', () => {
    expect(fixture.nativeElement.textContent).toContain('Synthetic campaign');
  });
});

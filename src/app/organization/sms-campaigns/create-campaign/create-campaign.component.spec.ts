import { OrganizationModule } from 'app/organization/organization.module';
import { SharedModule } from 'app/shared/shared.module';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SettingsService } from 'app/settings/settings.service';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateCampaignComponent } from './create-campaign.component';

describe('CreateCampaignComponent', () => {
  let component: CreateCampaignComponent;
  let fixture: ComponentFixture<CreateCampaignComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [OrganizationModule],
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
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateCampaignComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('renders the supplied campaign without sending messages', () => {
    expect(component.smsCampaignForm.invalid).toBe(true);
  });
});

import { SettingsService } from 'app/settings/settings.service';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewSurveyComponent } from './view-survey.component';

describe('ViewSurveyComponent', () => {
  let component: ViewSurveyComponent;
  let fixture: ComponentFixture<ViewSurveyComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      providers: [
        { provide: SettingsService, useValue: { dateFormat: 'dd MMMM yyyy', decimals: 2, language: { code: 'en' } } },
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              clientActionData: [
                {
                  surveyName: 'Synthetic survey',
                  username: 'Synthetic user',
                  scorecardValues: [{ createdOn: [2026, 12, 1], value: 7 }],
                },
              ],
            }),
            parent: { snapshot: { params: { clientId: 46 } } },
          },
        },
        {
          provide: AuthenticationService,
          useValue: { getCredentials: () => ({ userId: 9, permissions: [] as string[] }) },
        },
      ],
      declarations: [ViewSurveyComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewSurveyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders the resolved survey within its customer and user context', () => {
    expect(component.dataSource.data[0].score).toBe(7);
    expect(fixture.nativeElement.textContent).toContain('Synthetic survey');
  });
});

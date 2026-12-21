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
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({ survey: { key: 'SYNTHETIC', name: 'Synthetic survey', questionDatas: [] } }),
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
    expect(fixture.nativeElement.textContent).toContain('SYNTHETIC');
  });
});

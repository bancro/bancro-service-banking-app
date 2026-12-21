import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeSurveyComponent } from './take-survey.component';

describe('TakeSurveyComponent', () => {
  let component: TakeSurveyComponent;
  let fixture: ComponentFixture<TakeSurveyComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { data: of({ clientActionData: [] }), parent: { snapshot: { params: { clientId: 46 } } } },
        },
        {
          provide: AuthenticationService,
          useValue: { getCredentials: () => ({ userId: 9, permissions: [] as string[] }) },
        },
      ],
      declarations: [TakeSurveyComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeSurveyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders the resolved survey within its customer and user context', () => {
    expect(component.clientId).toBe(46);
    expect(component.userId).toBe(9);
    expect(component.isAnyResponse()).toBe(true);
  });
});

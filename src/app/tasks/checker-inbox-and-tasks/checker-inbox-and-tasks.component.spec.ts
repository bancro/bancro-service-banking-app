import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DirectivesModule } from 'app/directives/directives.module';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { CheckerInboxAndTasksComponent } from './checker-inbox-and-tasks.component';

describe('CheckerInboxAndTasksComponent', () => {
  let component: CheckerInboxAndTasksComponent;
  let fixture: ComponentFixture<CheckerInboxAndTasksComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [CheckerInboxAndTasksComponent],
      imports: [DirectivesModule],
      providers: [
        {
          provide: AuthenticationService,
          useValue: { getCredentials: () => ({ permissions: ['UPDATE_CONFIGURATION_CHECKER'] }) },
        },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CheckerInboxAndTasksComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.canReview).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Checker Inbox');
  });
});

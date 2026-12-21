import { HasPermissionDirective } from 'app/directives/has-permission/has-permission.directive';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [HomeComponent, HasPermissionDirective],
      providers: [
        {
          provide: AuthenticationService,
          useValue: {
            getCredentials: () => ({
              username: 'qa-reviewer',
              officeName: 'QA Office',
              permissions: ['ALL_FUNCTIONS'],
            }),
          },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Welcome back, qa-reviewer');
    expect(fixture.nativeElement.textContent).toContain('QA Office');
  });
});

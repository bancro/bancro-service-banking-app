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
              staffDisplayName: 'QA Reviewer',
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

  it('clearly limits quick navigation to pages and explains empty matches', () => {
    component.searchText.setValue('No such page');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('input').placeholder).toBe('Search pages and activities...');
    expect(fixture.nativeElement.textContent).toContain('Use the header search');
    component.searchText.setValue('client');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Customer directory');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Welcome back, QA Reviewer');
    expect(fixture.nativeElement.textContent).toContain('QA Office');
  });
});

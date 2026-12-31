import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { AuthenticationService } from '../core/authentication/authentication.service';
import { ConfigurationWizardService } from '../configuration-wizard/configuration-wizard.service';
import { HomeModule } from './home.module';
import { HomeComponent } from './home.component';

describe('Native Bancro home workspace', () => {
  let fixture: ComponentFixture<HomeComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [HomeModule],
      providers: [
        {
          provide: AuthenticationService,
          useValue: {
            getCredentials: () => ({
              username: 'test-user',
              officeName: 'Head Office',
              permissions: ['ALL_FUNCTIONS'],
            }),
          },
        },
        { provide: ConfigurationWizardService, useValue: { showHome: false, showHomeSearchActivity: false } },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
  });

  it('renders native workspace cards and a searchable activity list without Material form shells', () => {
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelectorAll('.workspace-tile').length).toBe(3);
    expect(page.querySelector('mat-card, mat-form-field, mat-autocomplete')).toBeNull();
    const input: HTMLInputElement = page.querySelector('#home-activity-search');
    const first = fixture.componentInstance.allActivities[0];
    input.value = first.activity.slice(0, 4);
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(page.querySelector('.activity-results').textContent).toContain('Customer directory');
    expect(page.querySelector('.activity-results a').getAttribute('href')).toContain(first.path);
    expect(page.querySelector('.search-count').textContent).toContain('matching');
    input.value = 'no-activity-with-this-name';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(page.querySelector('.search-count').textContent).toContain('0 matching');
    input.value = '';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(page.querySelector('.search-hint')).toBeTruthy();
  });
});

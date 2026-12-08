import { of, Subject, throwError } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SelfServiceModule } from '../self-service.module';
import { AppConfigurationComponent } from './app-configuration.component';
describe('Customer-app configuration', () => {
  let component: AppConfigurationComponent;
  let http: any;
  let auth: any;
  const original = {
    version: 3,
    profile: {
      organisationName: 'Bancro',
      summary: '',
      description: '',
      language: 'en',
      dateFormat: 'dd MMMM yyyy',
      email: 'contact@example.test',
      phone: '+234 800 000 0000',
      website: 'https://example.test',
    },
  };
  beforeEach(() => {
    http = jasmine.createSpyObj('http', ['get', 'put']);
    http.get.and.returnValue(of(original));
    auth = { getCredentials: () => ({ permissions: ['READ_CONFIGURATION', 'UPDATE_CONFIGURATION'] }) };
    component = new AppConfigurationComponent(http, auth);
    component.ngOnInit();
  });
  it('loads persisted data and discards edits without writing', () => {
    component.profile.organisationName = 'Draft';
    expect(component.dirty).toBe(true);
    component.cancel();
    expect(component.profile.organisationName).toBe('Bancro');
    expect(http.put).not.toHaveBeenCalled();
  });
  it('saves a revision and blocks duplicate submissions', () => {
    const pending = new Subject<any>();
    http.put.and.returnValue(pending);
    component.profile.summary = 'Welcome';
    component.save(true);
    component.save(true);
    expect(http.put.calls.count()).toBe(1);
    expect(http.put.calls.mostRecent().args[1].version).toBe(3);
    pending.next({ ...original, version: 4, profile: { ...original.profile, summary: 'Welcome' } });
    expect(component.version).toBe(4);
    expect(component.dirty).toBe(false);
  });
  it('retains draft and requires reload after a conflict', () => {
    http.put.and.returnValue(throwError({ status: 409 }));
    component.profile.summary = 'Draft';
    component.save(true);
    expect(component.profile.summary).toBe('Draft');
    expect(component.conflict).toBe(true);
    component.save(true);
    expect(http.put.calls.count()).toBe(1);
    component.load();
    expect(component.conflict).toBe(false);
  });
  it('blocks invalid and read-only saves', () => {
    component.profile.summary = 'Draft';
    component.save(false);
    expect(http.put).not.toHaveBeenCalled();
    auth.getCredentials = () => ({ permissions: ['ALL_FUNCTIONS_READ'] });
    component.save(true);
    expect(http.put).not.toHaveBeenCalled();
  });
  it('blocks reads without permission', () => {
    auth.getCredentials = () => ({ permissions: [] as string[] });
    http.get.calls.reset();
    component.load();
    expect(http.get).not.toHaveBeenCalled();
  });
  it('renders the real form, preview and all registered icons', async () => {
    await TestBed.configureTestingModule({
      imports: [SelfServiceModule, RouterTestingModule, NoopAnimationsModule],
      providers: [
        { provide: HttpClient, useValue: http },
        { provide: AuthenticationService, useValue: auth },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(AppConfigurationComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('input').length).toBe(4);
    expect(fixture.nativeElement.querySelector('.preview-body').textContent).toContain('Bancro');
    expect(fixture.nativeElement.querySelectorAll('mat-form-field').length).toBe(0);
    fixture.destroy();
  });
});

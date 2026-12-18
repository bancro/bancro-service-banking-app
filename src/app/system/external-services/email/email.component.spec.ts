import { CommonModule } from '@angular/common';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of, Subject, throwError } from 'rxjs';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SystemService } from 'app/system/system.service';
import { EmailComponent } from './email.component';
import { readSmtpConfiguration } from './smtp-configuration';

describe('Email settings overview', () => {
  let fixture: ComponentFixture<EmailComponent>;
  let component: EmailComponent;
  let service: any;
  let permissions: string[];
  beforeEach(async () => {
    permissions = ['UPDATE_EXTERNALSERVICES'];
    service = {
      getExternalConfiguration: jasmine.createSpy().and.returnValue(
        of([
          { name: 'password', value: 'test-only-secret' },
          { name: 'host', value: 'smtp.example.test' },
          { name: 'useTLS', value: 'false' },
          { name: 'fromEmail', value: 'sender@example.test' },
        ]),
      ),
    };
    await TestBed.configureTestingModule({
      imports: [CommonModule, RouterTestingModule],
      declarations: [EmailComponent],
      providers: [
        { provide: SystemService, useValue: service },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
    fixture = TestBed.createComponent(EmailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  it('maps named fields in arbitrary order and keeps secrets out of the rendered view', () => {
    expect(component.configuration.host).toBe('smtp.example.test');
    expect(component.configuration.useTLS).toBe(false);
    expect(fixture.nativeElement.textContent).toContain('Stored value protected');
    expect(fixture.nativeElement.textContent).not.toContain('test-only-secret');
    expect(fixture.nativeElement.querySelector('mat-table')).toBeNull();
    expect(service.getExternalConfiguration).toHaveBeenCalledWith('SMTP');
  });
  it('explains delivery is not confirmed by saved configuration', () => {
    expect(fixture.nativeElement.textContent).toContain('Saved settings do not confirm delivery');
    expect(fixture.nativeElement.textContent).toContain('connect it to a completed action');
  });
  it('hides edit for read-only roles', () => {
    permissions = ['READ_externalServiceConfiguration'];
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain('Edit settings');
    permissions = ['ALL_FUNCTIONS'];
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Edit settings');
  });
  it('handles unavailable configuration and retries without stale details', () => {
    service.getExternalConfiguration.and.returnValue(throwError(new Error('offline')));
    component.load();
    fixture.detectChanges();
    expect(component.configuration).toBeNull();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeTruthy();
    service.getExternalConfiguration.and.returnValue(of([{ name: 'host', value: 'recovered.example.test' }]));
    fixture.nativeElement.querySelector('button').click();
    fixture.detectChanges();
    expect(component.configuration.host).toBe('recovered.example.test');
    expect(component.error).toBe('');
  });
  it('rejects malformed responses', () => {
    service.getExternalConfiguration.and.returnValue(of({ error: true }));
    component.load();
    expect(component.error).toContain('could not be read');
    expect(component.loading).toBe(false);
  });
  it('cancels loading when leaving the page', () => {
    const result = new Subject<any>();
    service.getExternalConfiguration.and.returnValue(result);
    component.load();
    fixture.destroy();
    expect(result.observers.length).toBe(0);
  });
  it('normalizes API booleans without treating false strings as enabled', () => {
    for (const value of [false, 'false', '0', null]) {
      expect(readSmtpConfiguration([{ name: 'useTLS', value }]).useTLS).toBe(false);
    }
    for (const value of [true, 'true', 'TRUE', '1']) {
      expect(readSmtpConfiguration([{ name: 'useTLS', value }]).useTLS).toBe(true);
    }
  });
});

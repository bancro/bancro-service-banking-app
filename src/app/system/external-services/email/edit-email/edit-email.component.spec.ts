import { CommonModule } from '@angular/common';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, Subject, throwError } from 'rxjs';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SystemService } from 'app/system/system.service';
import { EditEmailComponent } from './edit-email.component';

describe('Native email settings editor', () => {
  let fixture: ComponentFixture<EditEmailComponent>;
  let component: EditEmailComponent;
  let service: any;
  let save: Subject<any>;
  let navigate: jasmine.Spy;
  let permissions: string[];
  const rows = [
    { name: 'fromName', value: 'Bancro Test' },
    { name: 'port', value: '587' },
    { name: 'password', value: 'XXXX' },
    { name: 'host', value: 'smtp.example.test' },
    { name: 'fromEmail', value: 'sender@example.test' },
    { name: 'useTLS', value: 'false' },
    { name: 'username', value: 'test-sender' },
  ];
  const change = (name: string, value: any) => {
    component.emailConfigurationForm.get(name).setValue(value);
    component.emailConfigurationForm.get(name).markAsDirty();
  };
  beforeEach(async () => {
    permissions = ['UPDATE_EXTERNALSERVICES'];
    save = new Subject();
    service = {
      getExternalConfiguration: jasmine.createSpy().and.returnValue(of(rows)),
      updateExternalConfiguration: jasmine.createSpy().and.returnValue(save),
    };
    await TestBed.configureTestingModule({
      imports: [CommonModule, ReactiveFormsModule, RouterTestingModule],
      declarations: [EditEmailComponent],
      providers: [
        { provide: SystemService, useValue: service },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.returnValue(Promise.resolve(true));
    fixture = TestBed.createComponent(EditEmailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  it('loads by field name, never prefills a password, and uses native controls', () => {
    expect(component.emailConfigurationForm.value.host).toBe('smtp.example.test');
    expect(component.emailConfigurationForm.value.useTLS).toBe(false);
    expect(component.emailConfigurationForm.value.password).toBe('');
    expect(fixture.nativeElement.querySelector('#smtp-password').type).toBe('password');
    expect(fixture.nativeElement.querySelectorAll('mat-form-field').length).toBe(0);
    expect(fixture.nativeElement.querySelector('button[type="submit"] mifosx-bancro-icon')).toBeTruthy();
  });
  it('saves only dirty values and preserves the stored password', () => {
    change('fromName', 'Updated test sender');
    component.submit();
    component.submit();
    expect(service.updateExternalConfiguration).toHaveBeenCalledTimes(1);
    expect(service.updateExternalConfiguration).toHaveBeenCalledWith('SMTP', { fromName: 'Updated test sender' });
    expect(navigate).not.toHaveBeenCalled();
    save.next({});
    expect(navigate).toHaveBeenCalled();
  });
  it('does not submit pristine or blank replacement password changes', () => {
    component.submit();
    change('password', '');
    component.submit();
    expect(service.updateExternalConfiguration).not.toHaveBeenCalled();
  });
  it('preserves exact replacement-password characters and never submits a mask', () => {
    change('password', 'XXXX');
    component.submit();
    expect(service.updateExternalConfiguration).not.toHaveBeenCalled();
    change('password', ' test-only replacement ');
    component.submit();
    expect(service.updateExternalConfiguration).toHaveBeenCalledWith('SMTP', { password: ' test-only replacement ' });
  });
  it('requires a password when the server has no stored value', () => {
    service.getExternalConfiguration.and.returnValue(of(rows.filter((row) => row.name !== 'password')));
    component.load();
    change('fromName', 'Changed');
    component.submit();
    expect(component.emailConfigurationForm.get('password').invalid).toBe(true);
    expect(service.updateExternalConfiguration).not.toHaveBeenCalled();
  });
  it('rejects invalid port ranges, fractional ports, invalid addresses and URL hosts', () => {
    for (const port of [0, 65536, 1.5, 'abc', '']) {
      change('port', port);
      component.submit();
      expect(component.emailConfigurationForm.get('port').invalid).toBe(true);
    }
    change('port', 587);
    change('fromEmail', 'bad-address');
    component.submit();
    expect(component.emailConfigurationForm.get('fromEmail').invalid).toBe(true);
    change('fromEmail', 'sender@example.test');
    change('host', 'https://smtp.example.test');
    component.submit();
    expect(component.emailConfigurationForm.get('host').invalid).toBe(true);
    expect(service.updateExternalConfiguration).not.toHaveBeenCalled();
  });
  it('keeps false TLS values explicit and serializes the port for the API', () => {
    change('useTLS', false);
    change('port', 2525);
    component.submit();
    expect(service.updateExternalConfiguration).toHaveBeenCalledWith('SMTP', { port: '2525', useTLS: false });
  });
  it('uses a non-submit, keyboard-operable new-password visibility control', () => {
    change('password', 'test-only');
    fixture.detectChanges();
    const toggle = fixture.nativeElement.querySelector('.password-toggle');
    expect(toggle.type).toBe('button');
    toggle.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#smtp-password').type).toBe('text');
    expect(service.updateExternalConfiguration).not.toHaveBeenCalled();
    toggle.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('#smtp-password').type).toBe('password');
  });
  it('retains the draft and masks the new password on a failed save', () => {
    change('fromName', 'Draft retained');
    component.passwordVisible = true;
    component.submit();
    save.error(new Error('offline'));
    fixture.detectChanges();
    expect(component.emailConfigurationForm.value.fromName).toBe('Draft retained');
    expect(component.passwordVisible).toBe(false);
    expect(component.saving).toBe(false);
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('could not be confirmed');
    expect(navigate).not.toHaveBeenCalled();
  });
  it('blocks direct submissions without the backend update permission', () => {
    change('fromName', 'Denied');
    permissions = ['READ_externalServiceConfiguration'];
    fixture.detectChanges();
    component.submit();
    expect(service.updateExternalConfiguration).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('fieldset').disabled).toBe(true);
    permissions = ['ALL_FUNCTIONS'];
    component.submit();
    expect(service.updateExternalConfiguration).toHaveBeenCalledTimes(1);
  });
  it('does not navigate from a save callback after leaving the editor', () => {
    change('fromName', 'Draft');
    component.submit();
    fixture.destroy();
    save.next({});
    expect(navigate).not.toHaveBeenCalled();
  });
  it('handles load failures and malformed replies without displaying an editable form', () => {
    service.getExternalConfiguration.and.returnValue(throwError(new Error('unavailable')));
    component.load();
    expect(component.loaded).toBe(false);
    expect(component.loadError).toContain('unavailable');
    service.getExternalConfiguration.and.returnValue(of(null));
    component.load();
    expect(component.loaded).toBe(false);
    expect(component.loadError).toContain('could not be read');
    service.getExternalConfiguration.and.returnValue(of(rows));
    component.load();
    expect(component.loaded).toBe(true);
    expect(component.loadError).toBe('');
  });
  it('ends a stuck save with a retained draft and an uncertainty message', fakeAsync(() => {
    change('fromName', 'Pending draft');
    component.submit();
    tick(15001);
    expect(component.saving).toBe(false);
    expect(component.error).toContain('could not be confirmed');
    expect(component.emailConfigurationForm.value.fromName).toBe('Pending draft');
  }));
});

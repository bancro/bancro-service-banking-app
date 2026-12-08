import { CommonModule } from '@angular/common';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, Subject } from 'rxjs';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SystemService } from 'app/system/system.service';
import { EditConfigurationComponent } from './edit-configuration.component';

describe('Global configuration native editor', () => {
  let fixture: ComponentFixture<EditConfigurationComponent>;
  let component: EditConfigurationComponent;
  let service: any;
  let save: Subject<any>;
  let navigate: jasmine.Spy;
  let permissions: string[];
  const change = (name: string, value: any) => {
    component.configurationForm.get(name).setValue(value);
    component.configurationForm.get(name).markAsDirty();
  };
  beforeEach(async () => {
    permissions = ['UPDATE_CONFIGURATION'];
    save = new Subject();
    service = { updateConfiguration: jasmine.createSpy().and.returnValue(save) };
    await TestBed.configureTestingModule({
      imports: [CommonModule, ReactiveFormsModule, RouterTestingModule],
      declarations: [EditConfigurationComponent],
      providers: [
        { provide: SystemService, useValue: service },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              configuration: {
                id: 9,
                name: 'synthetic-setting',
                description: 'Local test setting',
                value: 7,
                stringValue: 'Original text',
                dateValue: [2026, 12, 5],
              },
            }),
          },
        },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.returnValue(Promise.resolve(true));
    fixture = TestBed.createComponent(EditConfigurationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  it('renders native fields and converts API dates without timezone changes', () => {
    expect(fixture.nativeElement.querySelector('#configuration-date').value).toBe('2026-12-05');
    expect(fixture.nativeElement.querySelectorAll('mat-form-field').length).toBe(0);
    expect(fixture.nativeElement.querySelector('button[type="submit"] mifosx-bancro-icon')).toBeTruthy();
  });
  it('saves only changed fields, accepts zero and prevents duplicate saves', () => {
    change('value', 0);
    component.submit();
    component.submit();
    expect(service.updateConfiguration).toHaveBeenCalledTimes(1);
    expect(service.updateConfiguration).toHaveBeenCalledWith(9, { value: 0 });
    expect(navigate).not.toHaveBeenCalled();
    save.next({});
    expect(navigate).toHaveBeenCalled();
  });
  it('serializes changed dates with an explicit matching date format', () => {
    change('dateValue', '2026-12-06');
    component.submit();
    expect(service.updateConfiguration).toHaveBeenCalledWith(9, {
      dateValue: '2026-12-06',
      locale: 'en',
      dateFormat: 'yyyy-MM-dd',
    });
  });
  it('rejects negative, fractional and unsafe numbers', () => {
    for (const value of [-1, 1.5, 2147483648, Number.MAX_SAFE_INTEGER + 1]) {
      change('value', value);
      component.submit();
    }
    expect(service.updateConfiguration).not.toHaveBeenCalled();
  });
  it('rejects text beyond the persisted limit without sending a request', () => {
    change('stringValue', 'x'.repeat(101));
    component.submit();
    expect(service.updateConfiguration).not.toHaveBeenCalled();
    expect(component.configurationForm.get('stringValue').invalid).toBe(true);
  });
  it('clears an optional number using null', () => {
    change('value', '');
    component.submit();
    expect(service.updateConfiguration).toHaveBeenCalledWith(9, { value: null });
  });
  it('blocks unsupported date clearing and unchanged submissions', () => {
    component.submit();
    expect(service.updateConfiguration).not.toHaveBeenCalled();
    change('dateValue', '');
    component.submit();
    expect(component.error).toContain('does not support clearing');
    expect(service.updateConfiguration).not.toHaveBeenCalled();
  });
  it('preserves entered text and permits recovery after failure', () => {
    change('stringValue', ' Retain my spaces ');
    component.submit();
    expect(service.updateConfiguration).toHaveBeenCalledWith(9, { stringValue: ' Retain my spaces ' });
    save.error(new Error('offline'));
    fixture.detectChanges();
    expect(component.saving).toBe(false);
    expect(component.configurationForm.value.stringValue).toBe(' Retain my spaces ');
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('could not be saved');
    expect(navigate).not.toHaveBeenCalled();
  });
  it('blocks read-only saves and navigation after leaving the editor', () => {
    change('value', 10);
    permissions = ['READ_CONFIGURATION'];
    component.submit();
    expect(service.updateConfiguration).not.toHaveBeenCalled();
    permissions = ['UPDATE_CONFIGURATION'];
    component.submit();
    fixture.destroy();
    save.next({});
    expect(navigate).not.toHaveBeenCalled();
  });
});

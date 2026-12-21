import { CommonModule } from '@angular/common';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { of, Subject, throwError } from 'rxjs';
import { AlertService } from 'app/core/alert/alert.service';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { SystemService } from 'app/system/system.service';
import { BusinessDateTabComponent } from './business-date-tab.component';

describe('Business and COB date controls', () => {
  let fixture: ComponentFixture<BusinessDateTabComponent>;
  let component: BusinessDateTabComponent;
  let service: any;
  let dialog: any;
  let settings: any;
  let confirm: Subject<any>;
  let save: Subject<any>;
  let alerts: Subject<any>;
  let permissions: string[];
  const values = [
    { type: 'BUSINESS_DATE', date: [2026, 12, 5] },
    { type: 'COB_DATE', date: '2026-12-04' },
  ];
  beforeEach(async () => {
    confirm = new Subject();
    save = new Subject();
    alerts = new Subject();
    permissions = ['UPDATE_BUSINESS_DATE'];
    service = {
      getConfigurationByName: jasmine.createSpy().and.returnValue(of({ enabled: true })),
      getBusinessDates: jasmine.createSpy().and.returnValue(of(values)),
      updateBusinessDate: jasmine.createSpy().and.returnValue(save),
    };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => confirm }) };
    settings = { setBusinessDate: jasmine.createSpy() };
    await TestBed.configureTestingModule({
      imports: [CommonModule, ReactiveFormsModule],
      declarations: [BusinessDateTabComponent],
      providers: [
        { provide: SystemService, useValue: service },
        { provide: SettingsService, useValue: settings },
        { provide: AlertService, useValue: { alertEvent: alerts, alert: jasmine.createSpy() } },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
        { provide: MatDialog, useValue: dialog },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
    fixture = TestBed.createComponent(BusinessDateTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  it('shows separate confirmed server dates and no Material form fields', () => {
    expect(fixture.nativeElement.textContent).toContain('2026-12-05');
    expect(fixture.nativeElement.textContent).toContain('2026-12-04');
    expect(fixture.nativeElement.querySelectorAll('mat-form-field').length).toBe(0);
    expect(settings.setBusinessDate).toHaveBeenCalledWith('2026-12-05');
  });
  it('binds the COB editor to the COB date and sends the correct date type', () => {
    component.edit('cobDate');
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input#cobDate');
    expect(input.value).toBe('2026-12-04');
    input.value = '2026-12-03';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(component.businessDateForm.value.businessDate).toBe('2026-12-05');
    component.submit();
    confirm.next({ confirm: true });
    expect(service.updateBusinessDate).toHaveBeenCalledWith({
      type: 'COB_DATE',
      date: '2026-12-03',
      dateFormat: 'yyyy-MM-dd',
      locale: 'en',
    });
  });
  it('confirms business-date changes and prevents duplicate submissions', () => {
    component.edit('businessDate');
    component.businessDateForm.patchValue({ businessDate: '2026-12-06' });
    component.submit();
    component.submit();
    expect(dialog.open).toHaveBeenCalledTimes(1);
    expect(service.updateBusinessDate).not.toHaveBeenCalled();
    confirm.next({ confirm: true });
    expect(service.updateBusinessDate).toHaveBeenCalledWith({
      type: 'BUSINESS_DATE',
      date: '2026-12-06',
      dateFormat: 'yyyy-MM-dd',
      locale: 'en',
    });
    expect(service.updateBusinessDate).toHaveBeenCalledTimes(1);
  });
  it('keeps confirmed dates when confirmation is dismissed and Cancel restores the field', () => {
    component.edit('cobDate');
    component.businessDateForm.patchValue({ cobDate: '2026-12-03' });
    component.submit();
    confirm.next(undefined);
    expect(component.pending).toBe(false);
    expect(service.updateBusinessDate).not.toHaveBeenCalled();
    component.cancel();
    expect(component.businessDateForm.value.cobDate).toBe('2026-12-04');
    expect(component.editing).toBeNull();
  });
  it('blocks blank, impossible, out-of-range and unchanged dates', () => {
    component.edit('businessDate');
    component.submit();
    for (const value of ['', '2026-02-30', '1999-12-31', '2101-01-01']) {
      component.businessDateForm.patchValue({ businessDate: value });
      component.submit();
    }
    expect(dialog.open).not.toHaveBeenCalled();
    expect(service.updateBusinessDate).not.toHaveBeenCalled();
  });
  it('uses the backend permission and blocks read-only and obsolete permission names', () => {
    for (const role of ['READ_BUSINESS_DATE', 'UPDATE_BUSINESSDATE']) {
      permissions = [role];
      component.edit('businessDate');
      expect(component.editing).toBeNull();
      component.submit();
    }
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('preserves entered dates on update failure', () => {
    component.edit('businessDate');
    component.businessDateForm.patchValue({ businessDate: '2026-12-06' });
    component.submit();
    confirm.next({ confirm: true });
    save.error(new Error('offline'));
    fixture.detectChanges();
    expect(component.pending).toBe(false);
    expect(component.editing).toBe('businessDate');
    expect(component.businessDateForm.value.businessDate).toBe('2026-12-06');
    expect(component.confirmedDates.businessDate).toBe('2026-12-05');
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('could not be confirmed');
  });
  it('reloads server values instead of claiming an approval-pending change succeeded', () => {
    component.edit('businessDate');
    component.businessDateForm.patchValue({ businessDate: '2026-12-06' });
    component.submit();
    confirm.next({ confirm: true });
    save.next({ commandId: 15 });
    expect(component.confirmedDates.businessDate).toBe('2026-12-05');
    expect(component.notice).toContain('approval status');
    expect(component.editing).toBeNull();
  });
  it('does not fabricate current dates after a load failure or missing records', () => {
    service.getBusinessDates.and.returnValue(throwError(new Error('offline')));
    component.refresh();
    expect(component.loading).toBe(false);
    expect(component.error).toContain('could not be loaded');
    component.edit('businessDate');
    expect(component.editing).toBeNull();
    service.getBusinessDates.and.returnValue(of([]));
    component.refresh();
    expect(component.confirmedDates.businessDate).toBe('');
    expect(component.error).toBe('');
    expect(component.notice).toContain('not been initialised');
    component.edit('businessDate');
    expect(component.editing).toBe('businessDate');
    expect(component.businessDateForm.value.businessDate).toBe('');
    component.businessDateForm.patchValue({ businessDate: '2026-01-01' });
    component.submit();
    expect(dialog.open.calls.mostRecent().args[1].data.dialogContext).toContain(
      'Set the initial business date to 2026-01-01',
    );
    expect(service.updateBusinessDate).not.toHaveBeenCalled();
    confirm.next({ confirm: true });
    expect(service.updateBusinessDate).toHaveBeenCalledWith({
      type: 'BUSINESS_DATE',
      date: '2026-01-01',
      dateFormat: 'yyyy-MM-dd',
      locale: 'en',
    });
  });
  it('handles a disabled configuration and disposes pending confirmations on destruction', () => {
    component.edit('businessDate');
    component.businessDateForm.patchValue({ businessDate: '2026-12-06' });
    component.submit();
    fixture.destroy();
    confirm.next({ confirm: true });
    expect(service.updateBusinessDate).not.toHaveBeenCalled();
    expect(alerts.observers.length).toBe(0);
  });
  it('clears editable state when business date processing is disabled', () => {
    service.getConfigurationByName.and.returnValue(of({ enabled: false }));
    component.refresh();
    fixture.detectChanges();
    component.edit('businessDate');
    expect(component.editing).toBeNull();
    expect(component.confirmedDates.businessDate).toBe('');
    expect(fixture.nativeElement.textContent).toContain('Business date processing is disabled');
  });
});

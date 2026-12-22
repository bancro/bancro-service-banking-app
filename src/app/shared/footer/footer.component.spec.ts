import { fakeAsync, tick } from '@angular/core/testing';
import { of, Subject } from 'rxjs';
import { FooterComponent } from './footer.component';
import { SettingsService } from '../../settings/settings.service';

describe('Footer business-date request lifecycle', () => {
  let component: FooterComponent;
  let configuration: Subject<any>;
  let version: Subject<any>;
  let alerts: Subject<any>;
  let system: any;
  let settings: any;
  let permissions: string[];
  beforeEach(() => {
    permissions = ['ALL_FUNCTIONS'];
    configuration = new Subject();
    version = new Subject();
    alerts = new Subject();
    system = {
      getConfigurationByName: jasmine.createSpy('configuration').and.returnValue(configuration),
      getBusinessDates: jasmine
        .createSpy('businessDates')
        .and.returnValue(of([{ type: 'BUSINESS_DATE', date: '2026-12-05' }])),
    };
    settings = {
      server: 'localhost',
      setBusinessDateConfig: jasmine.createSpy('dateConfig'),
      setBusinessDate: jasmine.createSpy('date'),
    };
    component = new FooterComponent(
      system,
      settings,
      { isAuthenticated: () => true, getCredentials: () => ({ permissions }) } as any,
      { alertEvent: alerts } as any,
      { formatDate: () => '2026-12-05' } as any,
      { getBackendInfo: () => version } as any,
    );
    component.ngOnInit();
  });
  afterEach(() => component.ngOnDestroy());
  it('cancels pending configuration, version and alert subscriptions when leaving a page', () => {
    expect(configuration.observers.length).toBe(1);
    component.ngOnDestroy();
    expect(configuration.observers.length).toBe(0);
    expect(version.observers.length).toBe(0);
    expect(alerts.observers.length).toBe(0);
    configuration.next({ enabled: true });
    expect(system.getBusinessDates).not.toHaveBeenCalled();
  });
  it('does not start another poll from an authentication alert after destruction', fakeAsync(() => {
    component.ngOnDestroy();
    alerts.next({ type: 'Authentication Start' });
    tick(60000);
    expect(system.getConfigurationByName).toHaveBeenCalledTimes(1);
  }));
  it('retains enabled business-date updates and stops the next poll on destruction', fakeAsync(() => {
    configuration.next({ enabled: true });
    expect(system.getBusinessDates).toHaveBeenCalled();
    expect(settings.setBusinessDate).toHaveBeenCalledWith('2026-12-05');
    component.ngOnDestroy();
    tick(60000);
    expect(system.getConfigurationByName).toHaveBeenCalledTimes(1);
  }));
  it('does not request restricted configuration or business dates for a payment checker', () => {
    permissions = ['READ_BANCRO_PAYMENT', 'UPDATE_BANCRO_OPERATIONS'];
    system.getConfigurationByName.calls.reset();
    component.getConfigurations();
    component.setBusinessDate();
    expect(system.getConfigurationByName).not.toHaveBeenCalled();
    expect(system.getBusinessDates).not.toHaveBeenCalled();
  });
  it('does not load a business date when the configuration is disabled', () => {
    configuration.next({ enabled: false });
    expect(settings.setBusinessDateConfig).toHaveBeenCalledWith(false);
    expect(system.getBusinessDates).not.toHaveBeenCalled();
  });
  it('accepts missing optional build metadata without breaking the shell', () => {
    expect(() => version.next({})).not.toThrow();
    expect(() => version.next(null)).not.toThrow();
    expect(component.versions.fineract).toEqual({ version: '', hash: '' });
  });
  it('shows initial setup without inventing a date or requesting a missing individual record', () => {
    system.getBusinessDates.and.returnValue(of([]));
    component.setBusinessDate();
    expect(component.businessDateNeedsSetup).toBe(true);
    expect(component.isBusinessDateDefined).toBe(false);
    expect(settings.setBusinessDate).not.toHaveBeenCalled();
  });
  it('reads array dates correctly and clears the setup notice after configuration', () => {
    component.businessDateNeedsSetup = true;
    system.getBusinessDates.and.returnValue(of([{ type: 'BUSINESS_DATE', date: [2026, 12, 5] }]));
    component.setBusinessDate();
    expect(component.businessDate.getMonth()).toBe(11);
    expect(component.businessDateNeedsSetup).toBe(false);
    expect(component.isBusinessDateDefined).toBe(true);
  });
  it('keeps the available version and complete build suffix', () => {
    version.next({ git: { build: { version: '1.9.0-abc-local' } } });
    expect(component.versions.fineract).toEqual({ version: '1.9.0', hash: 'abc-local' });
  });
  it('treats unavailable optional metadata separately from business-date configuration', () => {
    version.error({ status: 404 });
    expect(component.versions.fineract).toEqual({ version: '', hash: '' });
    configuration.next({ enabled: false });
    expect(settings.setBusinessDateConfig).toHaveBeenCalledWith(false);
  });
});

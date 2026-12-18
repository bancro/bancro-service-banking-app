import { of, Subject, throwError } from 'rxjs';
import { GlobalConfigurationsTabComponent } from './global-configurations-tab.component';

describe('Global configuration update safeguards', () => {
  let component: GlobalConfigurationsTabComponent;
  let service: any;
  let dialog: any;
  let confirm: Subject<any>;
  let save: Subject<any>;
  let permissions: string[];
  let setting: any;
  beforeEach(() => {
    permissions = ['UPDATE_CONFIGURATION'];
    setting = { id: 9, name: 'synthetic-setting', description: 'Local test setting', enabled: false, value: 7 };
    confirm = new Subject();
    save = new Subject();
    service = {
      getConfigurations: jasmine.createSpy().and.returnValue(of({ globalConfiguration: [setting] })),
      updateConfiguration: jasmine.createSpy().and.returnValue(save),
    };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => confirm }) };
    component = new GlobalConfigurationsTabComponent(
      { data: of({}) } as any,
      { alert: jasmine.createSpy() } as any,
      service,
      { navigate: jasmine.createSpy() } as any,
      {} as any,
      {} as any,
      dialog,
      { getCredentials: () => ({ permissions }) } as any,
    );
    component.ngOnInit();
  });
  it('filters descriptions and resets the current page', () => {
    component.paginator = { firstPage: jasmine.createSpy() } as any;
    component.applyFilter('local test');
    expect(component.dataSource.filteredData).toEqual([setting]);
    expect(component.paginator.firstPage).toHaveBeenCalled();
  });
  it('requires confirmation and does not flip a setting on cancellation', () => {
    component.toggleStatus(setting);
    expect(setting.enabled).toBe(false);
    expect(service.updateConfiguration).not.toHaveBeenCalled();
    confirm.next(undefined);
    expect(component.pendingId).toBeNull();
    expect(service.updateConfiguration).not.toHaveBeenCalled();
  });
  it('blocks duplicate updates and reflects only the confirmed server value', () => {
    component.toggleStatus(setting);
    component.toggleStatus(setting);
    expect(dialog.open).toHaveBeenCalledTimes(1);
    confirm.next({ confirm: true });
    expect(service.updateConfiguration).toHaveBeenCalledWith(9, { enabled: true });
    expect(setting.enabled).toBe(false);
    save.next({ changes: { enabled: true } });
    expect(setting.enabled).toBe(true);
    expect(component.pendingId).toBeNull();
  });
  it('does not claim approval-pending changes are active', () => {
    component.toggleStatus(setting);
    confirm.next({ confirm: true });
    save.next({ commandId: 17 });
    expect(setting.enabled).toBe(false);
    expect(component.notice).toContain('approval status');
  });
  it('keeps the last known value and requires refresh after a failed update', () => {
    component.toggleStatus(setting);
    confirm.next({ confirm: true });
    save.error(new Error('offline'));
    expect(setting.enabled).toBe(false);
    expect(component.error).toContain('could not be confirmed');
    component.toggleStatus(setting);
    expect(dialog.open).toHaveBeenCalledTimes(1);
    component.setConfigurationData();
    expect(component.error).toBe('');
  });
  it('blocks read-only users and exposes loading errors', () => {
    permissions = ['READ_CONFIGURATION'];
    component.toggleStatus(setting);
    expect(dialog.open).not.toHaveBeenCalled();
    service.getConfigurations.and.returnValue(throwError(new Error('offline')));
    component.setConfigurationData();
    expect(component.loading).toBe(false);
    expect(component.error).toContain('could not be loaded');
  });
});

import { SettingsComponent } from './settings.component';
import { SettingsService } from './settings.service';

describe('Workspace preferences', () => {
  let component: SettingsComponent;
  let service: any;

  beforeEach(() => {
    service = {
      language: { name: 'English', code: 'en' },
      dateFormat: 'yyyy-MM-dd',
      decimals: '3',
      setLanguage: jasmine.createSpy('setLanguage'),
      setDateFormat: jasmine.createSpy('setDateFormat'),
      setDecimalToDisplay: jasmine.createSpy('setDecimalToDisplay'),
    };
    component = new SettingsComponent(service as SettingsService);
    component.ngOnInit();
  });
  afterEach(() => component.ngOnDestroy());
  it('loads saved preferences without overwriting them on entry', () => {
    expect(component.dateFormat.value).toBe('yyyy-MM-dd');
    expect(component.decimalsToDisplay.value).toBe('3');
    expect(service.setDateFormat).not.toHaveBeenCalled();
    expect(component.saved).toBe(false);
  });
  it('saves each changed preference through the existing application service', () => {
    component.dateFormat.setValue('dd-MM-yy');
    component.decimalsToDisplay.setValue('2');
    component.language.setValue({ name: 'English', code: 'en' });
    expect(service.setDateFormat).toHaveBeenCalledWith('dd-MM-yy');
    expect(service.setDecimalToDisplay).toHaveBeenCalledWith('2');
    expect(service.setLanguage).toHaveBeenCalledWith({ name: 'English', code: 'en' });
    expect(component.saved).toBe(true);
  });
  it('stops saving after the settings page is destroyed', () => {
    component.ngOnDestroy();
    component.dateFormat.setValue('dd-MM-yy');
    expect(service.setDateFormat).not.toHaveBeenCalled();
  });
  it('reports blocked storage without claiming the change was saved', () => {
    service.setDateFormat.and.throwError('Storage blocked');
    component.dateFormat.setValue('dd-MM-yy');
    expect(component.saved).toBe(false);
    expect(component.saveError).toContain('Could not save');
    service.setDateFormat.and.stub();
    component.dateFormat.setValue('yyyy-MM-dd');
    expect(component.saveError).toBe('');
    expect(component.saved).toBe(true);
  });
});

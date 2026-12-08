import { UntypedFormBuilder } from '@angular/forms';
import { ChangePasswordDialogComponent } from './change-password-dialog.component';
describe('Native password dialog', () => {
  let component: ChangePasswordDialogComponent;
  let dialog: any;
  beforeEach(() => {
    dialog = { close: jasmine.createSpy() };
    component = new ChangePasswordDialogComponent(dialog, null, new UntypedFormBuilder());
    component.ngOnInit();
  });
  afterEach(() => component.ngOnDestroy());
  it('rejects empty or mismatched confirmation and revalidates on either edit', () => {
    component.confirm();
    expect(dialog.close).not.toHaveBeenCalled();
    component.changePasswordForm.setValue({ password: 'SyntheticOnly!42', repeatPassword: 'different' });
    component.confirm();
    expect(dialog.close).not.toHaveBeenCalled();
    component.changePasswordForm.get('repeatPassword').setValue('SyntheticOnly!42');
    expect(component.changePasswordForm.valid).toBe(true);
    component.changePasswordForm.get('password').setValue('changed');
    expect(component.changePasswordForm.invalid).toBe(true);
  });
  it('Cancel clears values and returns no credentials', () => {
    component.changePasswordForm.setValue({ password: 'SyntheticOnly!42', repeatPassword: 'SyntheticOnly!42' });
    component.cancel();
    expect(dialog.close).toHaveBeenCalledWith();
    expect(component.changePasswordForm.value).toEqual({ password: null, repeatPassword: null });
  });
  it('returns a matching copy once and immediately clears the fields', () => {
    component.changePasswordForm.setValue({ password: 'SyntheticOnly!42', repeatPassword: 'SyntheticOnly!42' });
    component.confirm();
    component.confirm();
    expect(dialog.close).toHaveBeenCalledTimes(1);
    expect(dialog.close).toHaveBeenCalledWith({ password: 'SyntheticOnly!42', repeatPassword: 'SyntheticOnly!42' });
    expect(component.changePasswordForm.value.password).toBeNull();
  });
});

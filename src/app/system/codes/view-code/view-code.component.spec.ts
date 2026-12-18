import { UntypedFormBuilder } from '@angular/forms';
import { fakeAsync, tick } from '@angular/core/testing';
import { BehaviorSubject, Subject, of, throwError } from 'rxjs';
import { ViewCodeComponent } from './view-code.component';

describe('Code value editor and record identity', () => {
  let component: ViewCodeComponent;
  let route: BehaviorSubject<any>;
  let service: any;
  let router: any;
  let dialog: any;
  let closed: Subject<any>;
  let save: Subject<any>;
  let grants: string[];
  let source: any[];
  beforeEach(() => {
    source = [
      { id: 13, name: 'Later value', description: 'Second in order', position: 2, active: true },
      { id: 7, name: 'First value', position: 1, active: false },
    ];
    route = new BehaviorSubject({ code: { id: 52, name: 'Local test', systemDefined: false }, codeValues: source });
    grants = ['CREATE_CODEVALUE', 'UPDATE_CODEVALUE', 'DELETE_CODEVALUE', 'DELETE_CODE'];
    closed = new Subject();
    save = new Subject();
    service = {
      getCodeValues: jasmine.createSpy().and.returnValue(of(source)),
      createCodeValue: jasmine.createSpy().and.returnValue(save),
      updateCodeValue: jasmine.createSpy().and.returnValue(save),
      deleteCodeValue: jasmine.createSpy().and.returnValue(save),
      deleteCode: jasmine.createSpy().and.returnValue(save),
    };
    router = { navigate: jasmine.createSpy() };
    dialog = {
      open: jasmine
        .createSpy()
        .and.callFake(() => ({ afterClosed: () => closed, close: () => closed.next(undefined), disableClose: false })),
    };
    component = new ViewCodeComponent({ data: route } as any, service, router, new UntypedFormBuilder(), dialog, {
      getCredentials: () => ({ permissions: grants }),
    } as any);
  });
  afterEach(() => component.ngOnDestroy());
  function edit(value: any = component.values[0]) {
    component.openValue(value);
    component.form.get('name').setValue('Edited label');
    component.form.markAsDirty();
  }
  it('sorts the directory without changing identity or source order', () => {
    expect(component.visible.map((value) => value.id)).toEqual([7, 13]);
    expect(source[0].id).toBe(13);
    edit(component.visible[0]);
    component.saveValue();
    expect(service.updateCodeValue).toHaveBeenCalledWith(
      52,
      7,
      jasmine.objectContaining({ name: 'Edited label', isActive: false }),
    );
  });
  it('preserves the saved active flag and values on Cancel', () => {
    edit();
    expect(component.form.value.isActive).toBe(true);
    component.form.get('isActive').setValue(false);
    component.closeDialog();
    component.openValue(component.values[0]);
    expect(component.form.value.name).toBe('Later value');
    expect(component.form.value.isActive).toBe(true);
    expect(service.updateCodeValue).not.toHaveBeenCalled();
  });
  it('validates names, descriptions and integer boundaries before calling the API', () => {
    component.openValue();
    component.form.patchValue({ name: '  ', description: 'x'.repeat(501), position: 1.5 });
    component.saveValue();
    expect(component.form.invalid).toBe(true);
    expect(service.createCodeValue).not.toHaveBeenCalled();
    component.form.patchValue({ name: 'A', description: '', position: 2147483648 });
    expect(component.form.invalid).toBe(true);
    component.form.patchValue({ position: 2147483647 });
    expect(component.form.valid).toBe(true);
  });
  it('creates one value and reloads authoritative server values without optimistic IDs', () => {
    component.openValue();
    component.form.patchValue({ name: ' New value ', position: 0 });
    component.saveValue();
    component.saveValue();
    expect(service.createCodeValue).toHaveBeenCalledTimes(1);
    expect(service.createCodeValue).toHaveBeenCalledWith(
      52,
      jasmine.objectContaining({ name: 'New value', isActive: true }),
    );
    save.next({ commandId: 99 });
    save.complete();
    expect(service.getCodeValues).toHaveBeenCalledTimes(1);
    expect(component.values.length).toBe(2);
    expect(component.notice).toContain('awaiting approval');
    expect(component.pending).toBe(false);
  });
  it('keeps failed edits and permits Cancel after failure', () => {
    edit();
    component.saveValue();
    save.error({ status: 409 });
    expect(component.dialogError).toContain('edits are retained');
    expect(component.form.value.name).toBe('Edited label');
    expect(component.pending).toBe(false);
    component.closeDialog();
    expect(component.values[0].name).toBe('Later value');
  });
  it('requires an edit and blocks duplicate dialogs', () => {
    component.openValue(component.values[0]);
    component.openValue();
    component.saveValue();
    expect(dialog.open).toHaveBeenCalledTimes(1);
    expect(service.updateCodeValue).not.toHaveBeenCalled();
  });
  it('enforces separate code and value delete permissions and system-defined protection', () => {
    grants = ['DELETE_CODEVALUE'];
    component.askDelete();
    expect(dialog.open).not.toHaveBeenCalled();
    component.askDelete(component.values[0]);
    component.closeDialog();
    expect(service.deleteCodeValue).not.toHaveBeenCalled();
    grants = ['ALL_FUNCTIONS'];
    component.codeData.systemDefined = true;
    component.askDelete();
    expect(dialog.open).toHaveBeenCalledTimes(1);
  });
  it('requires confirmation and uses the selected ID for deletion after sorting', () => {
    component.askDelete(component.visible[0]);
    expect(service.deleteCodeValue).not.toHaveBeenCalled();
    component.confirmDelete();
    component.confirmDelete();
    expect(service.deleteCodeValue).toHaveBeenCalledTimes(1);
    expect(service.deleteCodeValue).toHaveBeenCalledWith(52, 7);
    save.next({ subResourceId: 7 });
    save.complete();
    expect(service.getCodeValues).toHaveBeenCalledTimes(1);
  });
  it('blocks unauthorized and stale records', () => {
    grants = [];
    component.openValue();
    component.openValue(component.values[0]);
    component.askDelete(component.values[0]);
    expect(dialog.open).not.toHaveBeenCalled();
    grants = ['ALL_FUNCTIONS'];
    component.openValue({ id: 999, name: 'foreign' });
    component.askDelete({ id: 999 });
    expect(dialog.open).not.toHaveBeenCalled();
    edit();
    grants = [];
    component.saveValue();
    expect(service.updateCodeValue).not.toHaveBeenCalled();
  });
  it('filters and pages values with bounded rows and resets on reload', () => {
    route.next({
      code: { id: 52, name: 'Local' },
      codeValues: Array.from({ length: 23 }, (_, i) => ({ id: i + 1, name: 'Value ' + i, position: i, active: true })),
    });
    expect(component.visible.length).toBe(10);
    component.changePage(1);
    expect(component.visible[0].id).toBe(11);
    component.changePage(1);
    expect(component.visible.length).toBe(3);
    component.changePage(1);
    expect(component.page).toBe(2);
    component.search = 'Value 22';
    component.page = 0;
    expect(component.filtered.length).toBe(1);
    component.reloadValues();
    expect(component.page).toBe(0);
  });
  it('clears stale rows after refresh failure and recovers', () => {
    service.getCodeValues.and.returnValue(throwError({ status: 500 }));
    component.reloadValues();
    expect(component.values.length).toBe(0);
    expect(component.error).toContain('could not be refreshed');
    service.getCodeValues.and.returnValue(of(source));
    component.reloadValues();
    expect(component.values.length).toBe(2);
    expect(component.loading).toBe(false);
  });
  it('releases a stalled save and closes subscriptions on route changes', fakeAsync(() => {
    edit();
    component.saveValue();
    tick(30001);
    expect(component.pending).toBe(false);
    expect(component.dialogError).toContain('could not be saved');
    component.closeDialog();
    edit();
    component.saveValue();
    expect(save.observers.length).toBe(1);
    route.next({ code: { id: 99 }, codeValues: [] });
    expect(save.observers.length).toBe(0);
    expect(component.pending).toBe(false);
    component.ngOnDestroy();
    expect(route.observers.length).toBe(0);
  }));
});

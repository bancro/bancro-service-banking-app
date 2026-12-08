import { UntypedFormBuilder } from '@angular/forms';
import { fakeAsync, tick } from '@angular/core/testing';
import { BehaviorSubject, Subject } from 'rxjs';
import { CreateAccountNumberPreferenceComponent } from './create-account-number-preference/create-account-number-preference.component';
import { EditAccountNumberPreferenceComponent } from './edit-account-number-preference/edit-account-number-preference.component';
import { ViewAccountNumberPreferenceComponent } from './view-account-number-preference/view-account-number-preference.component';
import { AccountNumberPreferencesComponent } from './account-number-preferences.component';
import { NumberPreferencesDirective } from './number-preferences.directive';
describe('Account numbering workflow', () => {
  let c: NumberPreferencesDirective;
  let service: any;
  let router: any;
  let dialog: any;
  let grants: string[];
  let route: BehaviorSubject<any>;
  let response: Subject<any>;
  let closed: Subject<any>;
  const record = {
    id: 5,
    accountType: { id: 1, code: 'accountType.client', value: 'CLIENT' },
    prefixType: { id: 401, value: 'PREFIX_SHORT_NAME' },
    prefixCharacter: 'QA',
  };
  const template = {
    accountTypeOptions: [
      { id: 1, code: 'accountType.client', value: 'CLIENT' },
      { id: 6, code: 'accountType.shares', value: 'SHARES' },
    ],
    prefixTypeOptions: {
      'accountType.client': [
        { id: 1, value: 'OFFICE_NAME' },
        { id: 401, value: 'PREFIX_SHORT_NAME' },
      ],
      'accountType.shares': [] as { id: number; value: string }[],
    },
  };
  beforeEach(() => {
    response = new Subject();
    closed = new Subject();
    grants = ['ALL_FUNCTIONS'];
    route = new BehaviorSubject({
      accountNumberPreference: record,
      accountNumberPreferencesTemplate: template,
      accountNumberPreferences: [record],
    });
    service = {
      createAccountNumberPreference: jasmine.createSpy().and.returnValue(response),
      updateAccountNumberPreference: jasmine.createSpy().and.returnValue(response),
      deleteAccountNumberPreference: jasmine.createSpy().and.returnValue(response),
      getAccountNumberPreferences: jasmine.createSpy().and.returnValue(response),
      getAccountNumberPreference: jasmine.createSpy().and.returnValue(response),
    };
    router = { navigate: jasmine.createSpy() };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => closed, close: jasmine.createSpy() }) };
  });
  afterEach(() => c?.ngOnDestroy());
  function setup(mode: string = 'create') {
    const args: [any, any, any, any, any, any] = [
      { data: route },
      service,
      router,
      new UntypedFormBuilder(),
      dialog,
      { getCredentials: () => ({ permissions: grants }) },
    ];
    c =
      mode === 'edit'
        ? new EditAccountNumberPreferenceComponent(...args)
        : mode === 'view'
        ? new ViewAccountNumberPreferenceComponent(...args)
        : mode === 'list'
        ? new AccountNumberPreferencesComponent(...args)
        : new CreateAccountNumberPreferenceComponent(...args);
    c.ngOnInit();
  }
  function custom() {
    setup();
    c.form.patchValue({ accountType: 1 });
    c.form.patchValue({ prefixType: 401, prefixCharacter: ' QA ' });
  }
  it('uses correct modes for all four route components', () => {
    for (const mode of ['list', 'create', 'edit', 'view']) {
      setup(mode);
      expect(c.mode).toBe(mode);
      c.ngOnDestroy();
    }
  });
  it('requires a known type and supported prefix', () => {
    setup();
    c.submit();
    c.form.patchValue({ accountType: 99, prefixType: 401 });
    c.submit();
    expect(service.createAccountNumberPreference).not.toHaveBeenCalled();
  });
  it('switching account type clears stale prefix and custom text', () => {
    custom();
    c.form.get('accountType').setValue(6);
    expect(c.prefixes).toEqual([]);
    expect(c.form.value.prefixType).toBeNull();
    expect(c.form.value.prefixCharacter).toBe('');
  });
  it('uses backend code rather than translated display text for prefix lookup', () => {
    setup();
    c.form.get('accountType').setValue(1);
    expect(c.prefixes.length).toBe(2);
  });
  it('requires custom text and storage-length compliance', () => {
    custom();
    for (const value of ['', '  ', 'x'.repeat(51)]) {
      c.form.get('prefixCharacter').setValue(value);
      expect(c.valid).toBe(false);
    }
  });
  it('supports no-prefix creation without sending null or zero', () => {
    setup();
    c.form.get('accountType').setValue(6);
    c.submit();
    expect(service.createAccountNumberPreference).toHaveBeenCalledWith({ accountType: 6 });
  });
  it('trims custom prefix without mutating the draft', () => {
    custom();
    c.submit();
    expect(service.createAccountNumberPreference).toHaveBeenCalledWith({
      accountType: 1,
      prefixType: 401,
      prefixCharacter: 'QA',
    });
    expect(c.form.value.prefixCharacter).toBe(' QA ');
  });
  it('requires create permission and blocks duplicate submit', () => {
    custom();
    grants = [];
    c.submit();
    expect(service.createAccountNumberPreference).not.toHaveBeenCalled();
    grants = ['CREATE_ACCOUNTNUMBERFORMAT'];
    c.submit();
    c.submit();
    expect(service.createAccountNumberPreference).toHaveBeenCalledTimes(1);
  });
  it('navigates on confirmed creation only', () => {
    custom();
    c.submit();
    response.next({ resourceId: 7 });
    response.complete();
    expect(router.navigate).toHaveBeenCalledWith(['/system/account-number-preferences', 7]);
    expect(c.pending).toBe(false);
  });
  it('keeps approval distinct from a saved preference', () => {
    custom();
    c.submit();
    response.next({ commandId: 7 });
    response.complete();
    expect(c.notice).toContain('approval');
    expect(router.navigate).not.toHaveBeenCalled();
    expect(c.locked).toBe(true);
  });
  it('retains draft on rejected save', () => {
    custom();
    c.submit();
    response.error({ status: 400 });
    expect(c.form.value.prefixCharacter).toBe(' QA ');
    expect(c.uncertain).toBe(false);
    expect(c.pending).toBe(false);
  });
  it('blocks repeat save after uncertain outcome', () => {
    custom();
    c.submit();
    response.error({ status: 500 });
    c.submit();
    expect(c.uncertain).toBe(true);
    expect(service.createAccountNumberPreference).toHaveBeenCalledTimes(1);
  });
  it('times out saves without duplicate retry', fakeAsync(() => {
    custom();
    c.submit();
    tick(30001);
    expect(c.uncertain).toBe(true);
    expect(c.pending).toBe(false);
  }));
  it('restores saved custom prefix and disables unchanged edit', () => {
    setup('edit');
    expect(c.form.value.prefixCharacter).toBe('QA');
    expect(c.custom).toBe(true);
    expect(c.changed).toBe(false);
    c.submit();
    expect(service.updateAccountNumberPreference).not.toHaveBeenCalled();
  });
  it('editing cannot change the original account type', () => {
    setup('edit');
    c.form.get('accountType').setValue(6);
    expect(c.valid).toBe(false);
    c.submit();
    expect(service.updateAccountNumberPreference).not.toHaveBeenCalled();
  });
  it('clears an optional prefix explicitly while preserving account type', () => {
    setup('edit');
    c.form.get('prefixType').setValue(null);
    c.submit();
    expect(service.updateAccountNumberPreference).toHaveBeenCalledWith('5', {
      prefixType: null,
      prefixCharacter: null,
    });
  });
  it('updates custom text with the prefix to retain server validation', () => {
    setup('edit');
    c.form.get('prefixCharacter').setValue('NEW');
    c.submit();
    expect(service.updateAccountNumberPreference).toHaveBeenCalledWith('5', {
      prefixType: 401,
      prefixCharacter: 'NEW',
    });
  });
  it('blocks edit with create-only permission', () => {
    setup('edit');
    grants = ['CREATE_ACCOUNTNUMBERFORMAT'];
    c.form.get('prefixType').setValue(null);
    c.submit();
    expect(service.updateAccountNumberPreference).not.toHaveBeenCalled();
  });
  it('pages and filters without mutating source rows', () => {
    setup('list');
    c.rows = Array.from({ length: 12 }, (_, i) => ({ ...record, id: i, prefixCharacter: 'QA' + i }));
    c.move(1);
    expect(c.visibleRows.length).toBe(2);
    c.filter('QA11');
    expect(c.page).toBe(0);
    expect(c.filtered.length).toBe(1);
    expect(c.rows.length).toBe(12);
    c.size(0);
    expect(c.pageSize).toBe(10);
    c.size(25);
    expect(c.pageSize).toBe(25);
  });
  it('refresh replaces directory rows and clears loading', () => {
    setup('list');
    c.refresh();
    response.next([]);
    response.complete();
    expect(c.rows).toEqual([]);
    expect(c.loading).toBe(false);
  });
  it('refresh errors remain visible and retryable', () => {
    setup('view');
    c.refresh();
    response.error({ status: 500 });
    expect(c.loading).toBe(false);
    expect(c.error).toContain('refresh');
    expect(c.record.id).toBe(5);
  });
  it('delete opens one review and Cancel never deletes', () => {
    setup('view');
    c.delete({} as any);
    c.delete({} as any);
    expect(dialog.open).toHaveBeenCalledTimes(1);
    closed.next(false);
    expect(service.deleteAccountNumberPreference).not.toHaveBeenCalled();
    expect(c.confirming).toBe(false);
  });
  it('delete rechecks permission after review', () => {
    setup('view');
    c.delete({} as any);
    grants = [];
    closed.next(true);
    expect(service.deleteAccountNumberPreference).not.toHaveBeenCalled();
  });
  it('delete rejects a record change during review', () => {
    setup('view');
    c.delete({} as any);
    c.record = { ...record, id: 99 };
    closed.next(true);
    expect(service.deleteAccountNumberPreference).not.toHaveBeenCalled();
  });
  it('successful deletion navigates back and prevents duplicates', () => {
    setup('view');
    c.delete({} as any);
    closed.next(true);
    c.delete({} as any);
    expect(service.deleteAccountNumberPreference).toHaveBeenCalledTimes(1);
    response.next({ resourceId: 5 });
    response.complete();
    expect(router.navigate).toHaveBeenCalledWith(['/system/account-number-preferences']);
  });
  it('queued deletion preserves the record without false success navigation', () => {
    setup('view');
    c.delete({} as any);
    closed.next(true);
    response.next({ commandId: 8 });
    response.complete();
    expect(c.notice).toContain('approval');
    expect(c.record.id).toBe(5);
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('route updates discard prior form subscribers and stale responses', () => {
    custom();
    c.submit();
    route.next({
      accountNumberPreference: { ...record, id: 9 },
      accountNumberPreferencesTemplate: template,
      accountNumberPreferences: [],
    });
    response.next({ resourceId: 7 });
    expect(router.navigate).not.toHaveBeenCalled();
    expect(c.pending).toBe(false);
  });
  it('teardown cancels in-flight actions', () => {
    custom();
    c.submit();
    c.ngOnDestroy();
    response.next({ resourceId: 7 });
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('Cancel returns without writing', () => {
    custom();
    c.cancel();
    expect(router.navigate).toHaveBeenCalledWith(['/system/account-number-preferences']);
    expect(service.createAccountNumberPreference).not.toHaveBeenCalled();
  });
});

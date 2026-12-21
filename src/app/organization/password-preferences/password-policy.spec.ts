import { fakeAsync, tick } from '@angular/core/testing';
import { of, Subject, BehaviorSubject } from 'rxjs';
import { PasswordPreferencesComponent } from './password-preferences.component';

describe('Password policy administration', () => {
  let c: PasswordPreferencesComponent;
  let service: any;
  let dialog: any;
  let router: any;
  let grants: string[];
  let close: Subject<any>;
  let save: Subject<any>;
  const policies = [
    { id: 1, description: 'Policy one', active: true },
    { id: 2, description: 'Policy two', active: false },
  ];
  beforeEach(() => {
    close = new Subject();
    save = new Subject();
    grants = ['UPDATE_PASSWORD_VALIDATION_POLICY'];
    service = {
      getPasswordPreferencesTemplate: jasmine.createSpy().and.returnValue(of(policies)),
      updatePasswordPreferences: jasmine.createSpy().and.returnValue(save),
    };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => close, close: jasmine.createSpy() }) };
    router = { navigate: jasmine.createSpy() };
    c = new PasswordPreferencesComponent(
      { data: new BehaviorSubject({ passwordPreferencesTemplate: policies }) } as any,
      service,
      router,
      dialog,
      { getCredentials: () => ({ permissions: grants }) } as any,
    );
    c.ngOnInit();
  });
  afterEach(() => c.ngOnDestroy());
  it('corrects legacy policy wording without altering identifiers or the policy definition', () => {
    const legacy = {
      id: 1,
      description: 'Password most be at least 1 character and not more that 50 characters long',
      active: true,
    };
    c.accept([legacy]);
    expect(c.policies[0].description).toContain('Password must be');
    expect(c.policies[0].description).toContain('not more than 50');
    expect(c.policies[0].id).toBe(1);
    expect(legacy.description).toContain('Password most be');
  });
  it('identifies the active policy and keeps an independent draft', () => {
    expect(c.active).toBe(1);
    c.selected = 2;
    expect(policies[0].active).toBe(true);
    expect(c.dirty).toBe(true);
  });
  it('does not allow malformed or ambiguous policy sets', () => {
    for (const rows of [
      undefined,
      [],
      [policies[1]],
      [policies[0], policies[0]],
      [policies[0], { ...policies[1], active: true }],
    ]) {
      c.accept(rows);
      expect(c.loaded).toBe(false);
    }
  });
  it('discards selection without changing the active policy', () => {
    c.selected = 2;
    c.discard();
    expect(c.selected).toBe(1);
    expect(service.updatePasswordPreferences).not.toHaveBeenCalled();
  });
  it('requires the exact update permission', () => {
    grants = ['UPDATE_USER'];
    c.selected = 2;
    c.review(null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('rejects unknown selection and unchanged policy', () => {
    c.review(null);
    c.selected = 999;
    c.review(null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('rechecks permission after review', () => {
    c.selected = 2;
    c.review(null);
    grants = [];
    close.next(true);
    expect(service.updatePasswordPreferences).not.toHaveBeenCalled();
  });
  it('rejects changed selection after review', () => {
    c.selected = 2;
    c.review(null);
    c.selected = 1;
    close.next(true);
    expect(service.updatePasswordPreferences).not.toHaveBeenCalled();
  });
  it('rejects changed policy definitions after review', () => {
    c.selected = 2;
    c.review(null);
    c.policies[1].description = 'Changed';
    close.next(true);
    expect(service.updatePasswordPreferences).not.toHaveBeenCalled();
  });
  it('keeps draft on review dismissal', () => {
    c.selected = 2;
    c.review(null);
    close.next(undefined);
    expect(c.selected).toBe(2);
    expect(service.updatePasswordPreferences).not.toHaveBeenCalled();
  });
  it('submits only the reviewed policy id and blocks duplicates', () => {
    c.selected = 2;
    c.review(null);
    c.review(null);
    expect(dialog.open).toHaveBeenCalledTimes(1);
    close.next(true);
    c.review(null);
    expect(service.updatePasswordPreferences).toHaveBeenCalledWith({ validationPolicyId: 2 });
    expect(service.updatePasswordPreferences).toHaveBeenCalledTimes(1);
  });
  it('does not display an accepted request as the active policy before readback', () => {
    c.selected = 2;
    c.review(null);
    close.next(true);
    save.next({ resourceId: 2 });
    save.complete();
    expect(c.active).toBe(1);
    expect(c.notice).toContain('Refresh');
    expect(c.locked).toBe(true);
  });
  it('reports an independent approval request', () => {
    c.selected = 2;
    c.review(null);
    close.next(true);
    save.next({ commandId: 7 });
    save.complete();
    expect(c.notice).toContain('approval');
    expect(c.active).toBe(1);
  });
  it('preserves a rejected selection', () => {
    c.selected = 2;
    c.review(null);
    close.next(true);
    save.error({ status: 400 });
    expect(c.uncertain).toBe(false);
    expect(c.selected).toBe(2);
  });
  it('requires readback after an unconfirmed timeout', fakeAsync(() => {
    c.selected = 2;
    c.review(null);
    close.next(true);
    tick(30001);
    expect(c.uncertain).toBe(true);
    expect(c.pending).toBe(false);
    c.review(null);
    expect(service.updatePasswordPreferences).toHaveBeenCalledTimes(1);
    c.refresh();
    expect(c.uncertain).toBe(false);
    expect(c.selected).toBe(1);
  }));
  it('does not discard dirty edits on refresh', () => {
    c.selected = 2;
    c.refresh();
    expect(service.getPasswordPreferencesTemplate).not.toHaveBeenCalled();
  });
  it('blocks navigation and discard while saving', () => {
    c.selected = 2;
    c.review(null);
    close.next(true);
    c.back();
    c.discard();
    expect(router.navigate).not.toHaveBeenCalled();
    expect(c.selected).toBe(2);
  });
  it('stops pending confirmation after teardown', () => {
    c.selected = 2;
    c.review(null);
    c.ngOnDestroy();
    close.next(true);
    expect(service.updatePasswordPreferences).not.toHaveBeenCalled();
  });
});

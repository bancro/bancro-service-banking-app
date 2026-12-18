import { fakeAsync, tick } from '@angular/core/testing';
import { BehaviorSubject, Subject } from 'rxjs';
import { RoleWorkspaceDirective } from './role-workspace.directive';
import { RolesAndPermissionsComponent } from './roles-and-permissions.component';
import { AddRoleComponent } from './add-role/add-role.component';
import { EditRoleComponent } from './edit-role/edit-role.component';
import { ViewRoleComponent } from './view-role/view-role.component';

describe('Role workspace safeguards', () => {
  let c: RoleWorkspaceDirective;
  let service: any;
  let router: any;
  let dialog: any;
  let route: BehaviorSubject<any>;
  let close: Subject<any>;
  let result: Subject<any>;
  let grants: string[];
  let record: any;
  let wizard: any;
  beforeEach(() => {
    grants = ['ALL_FUNCTIONS'];
    close = new Subject();
    result = new Subject();
    record = {
      id: 9,
      name: 'Test role',
      description: 'Synthetic scope',
      disabled: false,
      permissionUsageData: [
        { code: 'READ_USER', grouping: 'user', selected: true },
        { code: 'READ_CLIENT', grouping: 'client', selected: false },
        { code: 'UPDATE_USER', grouping: 'user', selected: false },
      ],
    };
    route = new BehaviorSubject({ roles: [record], role: record, roledetails: record });
    service = {};
    for (const method of [
      'getRoles',
      'getRole',
      'createRole',
      'updateRole',
      'updateRolePermission',
      'enableRole',
      'disableRole',
      'deleteRole',
    ]) {
      service[method] = jasmine.createSpy().and.returnValue(result);
    }
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => close, close: jasmine.createSpy() }) };
    router = { navigate: jasmine.createSpy() };
    wizard = {};
  });
  afterEach(() => c?.ngOnDestroy());
  function setup(mode: string = 'view') {
    if (mode === 'create') {
      route.next({});
    }
    const args: [any, any, any, any, any, any] = [
      { data: route },
      service,
      router,
      dialog,
      { getCredentials: () => ({ permissions: grants }) },
      wizard,
    ];
    c =
      mode === 'list'
        ? new RolesAndPermissionsComponent(...args)
        : mode === 'create'
        ? new AddRoleComponent(...args)
        : mode === 'edit'
        ? new EditRoleComponent(...args)
        : new ViewRoleComponent(...args);
    c.ngOnInit();
  }
  function permissionDraft() {
    setup();
    c.editPermissions();
    c.setPermission(c.permissions[1], true);
  }
  function confirm(action: string = 'permissions') {
    c.review({} as any, action);
    close.next(true);
  }
  it('supports all four route modes', () => {
    setup('create');
    expect(c.mode).toBe('create');
    c.ngOnDestroy();
    setup('edit');
    expect(c.mode).toBe('edit');
    c.ngOnDestroy();
    setup('list');
    expect(c.mode).toBe('list');
  });
  it('rejects empty and whitespace role fields', () => {
    setup('create');
    c.draft = { name: '  ', description: 'ok' };
    expect(c.valid).toBe(false);
    c.draft = { name: 'ok', description: ' ' };
    expect(c.valid).toBe(false);
  });
  it('matches backend length limits', () => {
    setup('create');
    c.draft = { name: 'n'.repeat(100), description: 'd'.repeat(500) };
    expect(c.valid).toBe(true);
    c.draft.name += 'x';
    expect(c.valid).toBe(false);
    c.draft.name = 'Name';
    c.draft.description += 'x';
    expect(c.valid).toBe(false);
  });
  it('trims creation fields', () => {
    setup('create');
    c.draft = { name: ' New role ', description: ' Description ' };
    confirm('save');
    expect(service.createRole).toHaveBeenCalledWith({ name: 'New role', description: 'Description' });
  });
  it('updates only the description with the actual role id', () => {
    setup('edit');
    c.draft.description = 'Updated';
    confirm('save');
    expect(service.updateRole).toHaveBeenCalledWith({ description: 'Updated' }, 9);
  });
  it('does not save unchanged description', () => {
    setup('edit');
    confirm('save');
    expect(service.updateRole).not.toHaveBeenCalled();
  });
  it('does not mutate resolver permission values', () => {
    permissionDraft();
    expect(record.permissionUsageData[1].selected).toBe(false);
  });
  it('groups unsorted permissions without losing a repeated group', () => {
    setup();
    expect(c.groups).toEqual(['client', 'user']);
    c.grouping = 'user';
    expect(c.filtered.length).toBe(2);
  });
  it('discards changes across multiple groups', () => {
    permissionDraft();
    c.setPermission(c.permissions[0], false);
    c.cancelPermissions();
    expect(c.changes.length).toBe(0);
    expect(c.permissions[0].selected).toBe(true);
    expect(c.editing).toBe(false);
  });
  it('sends only changed permission codes', () => {
    permissionDraft();
    confirm();
    expect(service.updateRolePermission).toHaveBeenCalledWith(9, { permissions: { READ_CLIENT: true } });
  });
  it('includes explicit false for a removed permission', () => {
    setup();
    c.editPermissions();
    c.setPermission(c.permissions[0], false);
    confirm();
    expect(service.updateRolePermission).toHaveBeenCalledWith(9, { permissions: { READ_USER: false } });
  });
  it('reverting a selection removes its change', () => {
    permissionDraft();
    c.setPermission(c.permissions[1], false);
    expect(c.changes.length).toBe(0);
    confirm();
    expect(service.updateRolePermission).not.toHaveBeenCalled();
  });
  it('rejects a foreign permission object', () => {
    setup();
    c.editPermissions();
    const foreign = { selected: false };
    c.setPermission(foreign, true);
    expect(foreign.selected).toBe(false);
  });
  it('does not edit a read-only role', () => {
    grants = ['READ_ROLE'];
    setup();
    c.editPermissions();
    expect(c.editing).toBe(false);
    expect(c.allowed('delete')).toBe(false);
  });
  it('uses the exact permission-update capability', () => {
    grants = ['UPDATE_ROLE'];
    setup();
    c.editPermissions();
    expect(c.editing).toBe(false);
    grants = ['UPDATE_ROLEPERMISSION'];
    c.editPermissions();
    expect(c.editing).toBe(true);
  });
  it('protects system role by id even if renamed', () => {
    record.id = 1;
    setup();
    expect(c.protectedRole).toBe(true);
    for (const a of ['save', 'permissions', 'delete', 'enable', 'disable']) {
      expect(c.allowed(a)).toBe(false, a);
    }
  });
  it('protects the named super user role', () => {
    record.name = 'Super user';
    setup();
    expect(c.protectedRole).toBe(true);
  });
  it('rechecks access after confirmation', () => {
    permissionDraft();
    c.review({} as any, 'permissions');
    grants = [];
    close.next(true);
    expect(service.updateRolePermission).not.toHaveBeenCalled();
  });
  it('rejects a changed draft after review', () => {
    permissionDraft();
    c.review({} as any, 'permissions');
    c.permissions[2].selected = true;
    close.next(true);
    expect(service.updateRolePermission).not.toHaveBeenCalled();
  });
  it('keeps the draft after cancelling review', () => {
    permissionDraft();
    c.review({} as any, 'permissions');
    close.next(false);
    expect(c.changes.length).toBe(1);
    expect(c.editing).toBe(true);
    expect(service.updateRolePermission).not.toHaveBeenCalled();
  });
  it('blocks duplicate confirmations and submits', () => {
    permissionDraft();
    c.review({} as any, 'permissions');
    c.review({} as any, 'permissions');
    expect(dialog.open).toHaveBeenCalledTimes(1);
    close.next(true);
    close.next(true);
    expect(service.updateRolePermission).toHaveBeenCalledTimes(1);
  });
  it('locks toggles while pending', () => {
    permissionDraft();
    confirm();
    c.setPermission(c.permissions[0], false);
    expect(c.permissions[0].selected).toBe(true);
  });
  it('keeps saved access unchanged until server readback', () => {
    permissionDraft();
    confirm();
    result.next({ resourceId: 9 });
    expect(c.permissions[1].saved).toBe(false);
    expect(c.notice).toContain('Refresh');
  });
  it('distinguishes queued approval from applied access', () => {
    permissionDraft();
    confirm();
    result.next({ commandId: 30 });
    expect(c.notice).toContain('approval');
    expect(c.permissions[1].saved).toBe(false);
  });
  it('retains rejected draft without claiming success', () => {
    permissionDraft();
    confirm();
    result.error({ status: 403 });
    expect(c.error).toContain('rejected');
    expect(c.uncertain).toBe(false);
    expect(c.changes.length).toBe(1);
    expect(c.notice).toBe('');
  });
  it('blocks blind retry after transport error', () => {
    permissionDraft();
    confirm();
    result.error({ status: 0 });
    expect(c.uncertain).toBe(true);
    confirm();
    expect(service.updateRolePermission).toHaveBeenCalledTimes(1);
  });
  it('times out without claiming success', fakeAsync(() => {
    permissionDraft();
    confirm();
    tick(30001);
    expect(c.pending).toBe(false);
    expect(c.uncertain).toBe(true);
  }));
  it('does not discard unsaved changes on refresh', () => {
    permissionDraft();
    c.refresh();
    expect(service.getRole).not.toHaveBeenCalled();
  });
  it('allows readback after an uncertain save and prevents overlap', () => {
    permissionDraft();
    c.uncertain = true;
    c.refresh();
    c.refresh();
    expect(service.getRole).toHaveBeenCalledTimes(1);
    result.next(record);
    expect(c.uncertain).toBe(false);
    expect(c.changes.length).toBe(0);
  });
  it('routes successful creation to the actual created id', () => {
    setup('create');
    c.draft = { name: 'New', description: 'Test' };
    confirm('save');
    result.next({ resourceId: 27 });
    expect(router.navigate).toHaveBeenCalledWith(['/system/roles-and-permissions', 27]);
  });
  it('enables only disabled roles', () => {
    setup();
    confirm('enable');
    expect(service.enableRole).not.toHaveBeenCalled();
    record.disabled = true;
    confirm('enable');
    expect(service.enableRole).toHaveBeenCalledWith(9);
  });
  it('disables only enabled roles', () => {
    record.disabled = true;
    setup();
    confirm('disable');
    expect(service.disableRole).not.toHaveBeenCalled();
    record.disabled = false;
    confirm('disable');
    expect(service.disableRole).toHaveBeenCalledWith(9);
  });
  it('delete review cancellation does not delete', () => {
    setup();
    c.review({} as any, 'delete');
    close.next(false);
    expect(service.deleteRole).not.toHaveBeenCalled();
  });
  it('navigates after confirmed deletion response', () => {
    setup();
    confirm('delete');
    result.next({ resourceId: 9 });
    expect(router.navigate).toHaveBeenCalledWith(['/system/roles-and-permissions']);
  });
  it('searches role description and resets pages', () => {
    setup('list');
    c.query = 'synthetic';
    expect(c.filtered.length).toBe(1);
    c.page = 3;
    c.filter();
    expect(c.page).toBe(0);
  });
  it('bounds pagination and page sizes', () => {
    setup();
    c.move(1);
    expect(c.page).toBe(0);
    c.size(0);
    expect(c.pageSize).toBe(10);
    c.size(25);
    expect(c.pageSize).toBe(25);
  });
  it('preserves guided setup transitions', () => {
    setup('list');
    wizard.showRolesandPermissionPage = true;
    expect(c.guide).toBe(true);
    c.guideStep(true);
    expect(wizard.showUsers).toBe(true);
    expect(router.navigate).toHaveBeenCalledWith(['/appusers']);
  });
  it('teardown prevents stale dialog submission', () => {
    permissionDraft();
    c.review({} as any, 'permissions');
    c.ngOnDestroy();
    close.next(true);
    expect(service.updateRolePermission).not.toHaveBeenCalled();
  });
});

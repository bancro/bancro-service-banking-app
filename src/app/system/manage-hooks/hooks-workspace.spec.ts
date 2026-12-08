import { fakeAsync, tick } from '@angular/core/testing';
import { UntypedFormBuilder } from '@angular/forms';
import { BehaviorSubject, Subject } from 'rxjs';
import { HooksWorkspaceDirective } from './hooks-workspace.directive';
import { CreateHookComponent } from './create-hook/create-hook.component';
import { EditHookComponent } from './edit-hook/edit-hook.component';
import { ViewHookComponent } from './view-hook/view-hook.component';
import { ManageHooksComponent } from './manage-hooks.component';

describe('Hook workspace workflow', () => {
  let c: HooksWorkspaceDirective;
  let service: any;
  let router: any;
  let route: BehaviorSubject<any>;
  let close: Subject<any>;
  let response: Subject<any>;
  let dialog: any;
  let grants: string[];
  const template = {
    templates: [
      {
        name: 'Web',
        schema: [
          { fieldName: 'Payload URL', optional: false },
          { fieldName: 'Content Type', optional: false },
        ],
      },
      {
        name: 'SMS Bridge',
        schema: [
          { fieldName: 'Payload URL', optional: false },
          { fieldName: 'Phone Number', optional: false },
          { fieldName: 'SMS Provider', optional: false },
          { fieldName: 'SMS Provider Account Id', optional: false },
          { fieldName: 'SMS Provider Token', optional: false },
        ],
      },
      { name: 'Message Gateway', schema: [{ fieldName: 'SMS Provider Id', optional: false }] },
    ],
    groupings: [{ name: 'Customers', entities: [{ name: 'CLIENT', actions: ['CREATE', 'UPDATE'] }] }],
  };
  const record = {
    id: 8,
    name: 'Web',
    displayName: 'Local test hook',
    isActive: false,
    events: [{ entityName: 'CLIENT', actionName: 'CREATE' }],
    config: [
      { fieldName: 'Payload URL', fieldValue: 'http://127.0.0.1:19098/' },
      { fieldName: 'Content Type', fieldValue: 'json' },
    ],
  };
  beforeEach(() => {
    grants = ['ALL_FUNCTIONS'];
    close = new Subject();
    response = new Subject();
    route = new BehaviorSubject({ hooksTemplate: template, hook: record, hooks: [record] });
    service = {
      createHook: jasmine.createSpy().and.returnValue(response),
      updateHook: jasmine.createSpy().and.returnValue(response),
      deleteHook: jasmine.createSpy().and.returnValue(response),
      getHooks: jasmine.createSpy().and.returnValue(response),
      getHook: jasmine.createSpy().and.returnValue(response),
    };
    router = { navigate: jasmine.createSpy() };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => close, close: jasmine.createSpy() }) };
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
        ? new EditHookComponent(...args)
        : mode === 'view'
        ? new ViewHookComponent(...args)
        : mode === 'list'
        ? new ManageHooksComponent(...args)
        : new CreateHookComponent(...args);
    if (mode === 'create') {
      route.next({ hooksTemplate: template });
    }
    c.ngOnInit();
  }
  function draft() {
    setup();
    c.form.patchValue({ displayName: 'Synthetic hook' });
    c.config.patchValue({ 'Payload URL': 'http://127.0.0.1:19098/', 'Content Type': 'json' });
    c.events = [{ entityName: 'CLIENT', actionName: 'CREATE' }];
  }
  function confirm() {
    c.review({} as any);
    close.next(true);
  }
  it('starts inactive and requires complete template fields and events', () => {
    setup();
    expect(c.form.value.isActive).toBe(false);
    expect(c.valid).toBe(false);
  });
  it('accepts a complete supported hook', () => {
    draft();
    expect(c.valid).toBe(true);
  });
  it('clears obsolete configuration when template changes', () => {
    draft();
    c.form.get('name').setValue('Message Gateway');
    expect(c.config.value['Payload URL']).toBeUndefined();
    expect(c.fields.length).toBe(1);
    expect(c.valid).toBe(false);
  });
  it('requires every SMS field including Phone Number', () => {
    draft();
    c.form.get('name').setValue('SMS Bridge');
    c.config.patchValue({
      'Payload URL': 'http://127.0.0.1:19098/',
      'SMS Provider': 'test',
      'SMS Provider Account Id': 'qa',
      'SMS Provider Token': 'synthetic',
    });
    expect(c.valid).toBe(false);
    c.config.patchValue({ 'Phone Number': '000' });
    expect(c.valid).toBe(true);
  });
  it('maps reordered configuration by field name', () => {
    setup('edit');
    expect(c.config.value['Content Type']).toBe('json');
    expect(c.config.value['Payload URL']).toBe('http://127.0.0.1:19098/');
    expect(c.changed).toBe(false);
  });
  it('retains existing secret without placing it in a form field', () => {
    route.next({
      hooksTemplate: template,
      hook: {
        ...record,
        name: 'SMS Bridge',
        config: [{ fieldName: 'SMS Provider Token', fieldValue: 'synthetic-only' }],
      },
    });
    setup('edit');
    expect(c.config.value['SMS Provider Token']).toBe('');
    expect(c.retained('SMS Provider Token')).toBe(true);
    expect(c.display({ fieldName: 'SMS Provider Token', fieldValue: 'synthetic-only' })).toBe('Configured');
  });
  it('includes retained secret and phone when sending a complete edited configuration', () => {
    route.next({
      hooksTemplate: template,
      hook: {
        ...record,
        name: 'SMS Bridge',
        config: [{ fieldName: 'SMS Provider Token', fieldValue: 'synthetic-only' }],
      },
    });
    setup('edit');
    c.config.patchValue({
      'Payload URL': 'http://127.0.0.1:19098/',
      'Phone Number': '000',
      'SMS Provider': 'test',
      'SMS Provider Account Id': 'qa',
    });
    confirm();
    const payload = service.updateHook.calls.mostRecent().args[1];
    expect(payload.config['SMS Provider Token']).toBe('synthetic-only');
    expect(payload.config['Phone Number']).toBe('000');
  });
  it('rejects invalid schemes and embedded URL credentials', () => {
    draft();
    for (const value of ['javascript:alert(1)', 'file:///tmp/test', 'http://user:pass@localhost/', 'bad']) {
      c.config.patchValue({ 'Payload URL': value });
      expect(c.valid).toBe(false, value);
    }
  });
  it('rejects invalid content type and overlong configuration', () => {
    draft();
    c.config.patchValue({ 'Content Type': 'xml' });
    expect(c.valid).toBe(false);
    c.config.patchValue({ 'Content Type': 'json', 'Payload URL': 'https://example.invalid/' + 'a'.repeat(101) });
    expect(c.valid).toBe(false);
  });
  it('rejects blank or overlong names', () => {
    draft();
    c.form.patchValue({ displayName: ' ' });
    expect(c.valid).toBe(false);
    c.form.patchValue({ displayName: 'x'.repeat(101) });
    expect(c.valid).toBe(false);
  });
  it('rejects missing, duplicate or unsupported events', () => {
    draft();
    c.events = [];
    expect(c.valid).toBe(false);
    c.events = [{ entityName: 'CLIENT', actionName: 'OTHER' }];
    expect(c.valid).toBe(false);
    c.events = [
      { entityName: 'CLIENT', actionName: 'CREATE' },
      { entityName: 'CLIENT', actionName: 'CREATE' },
    ];
    expect(c.valid).toBe(false);
  });
  it('adds only supported popup results', () => {
    draft();
    c.events = [];
    c.addEvent();
    close.next({ entity: 'CLIENT', action: 'UPDATE' });
    expect(c.events).toEqual([{ entityName: 'CLIENT', actionName: 'UPDATE' }]);
  });
  it('ignores duplicate event selections', () => {
    draft();
    c.addEvent();
    close.next({ entity: 'CLIENT', action: 'CREATE' });
    expect(c.events.length).toBe(1);
    expect(c.error).toContain('already selected');
  });
  it('ignores cancelled or invalid popup results', () => {
    draft();
    c.addEvent();
    close.next(undefined);
    expect(c.events.length).toBe(1);
    close.next({ entity: 'OTHER', action: 'CREATE' });
    expect(c.events.length).toBe(1);
  });
  it('removes an event without changing resolver data', () => {
    setup('edit');
    c.removeEvent(0);
    expect(c.events.length).toBe(0);
    expect(record.events.length).toBe(1);
  });
  it('Keep editing does not submit', () => {
    draft();
    c.review({} as any);
    close.next(false);
    expect(service.createHook).not.toHaveBeenCalled();
    expect(c.valid).toBe(true);
  });
  it('submits only after review with boolean activation and trimmed name', () => {
    draft();
    c.form.patchValue({ displayName: ' Synthetic hook ' });
    confirm();
    expect(service.createHook.calls.mostRecent().args[0].displayName).toBe('Synthetic hook');
    expect(service.createHook.calls.mostRecent().args[0].isActive).toBe(false);
  });
  it('rechecks permissions after review', () => {
    draft();
    c.review({} as any);
    grants = [];
    close.next(true);
    expect(service.createHook).not.toHaveBeenCalled();
  });
  it('rejects a changed draft after review', () => {
    draft();
    c.review({} as any);
    c.form.patchValue({ displayName: 'Changed' });
    close.next(true);
    expect(service.createHook).not.toHaveBeenCalled();
  });
  it('blocks duplicate requests while saving', () => {
    draft();
    confirm();
    confirm();
    expect(service.createHook).toHaveBeenCalledTimes(1);
    c.cancel();
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('distinguishes saved resource from approval request', () => {
    draft();
    confirm();
    response.next({ commandId: 1 });
    response.complete();
    expect(router.navigate).not.toHaveBeenCalled();
    expect(c.notice).toContain('approval');
    expect(c.locked).toBe(true);
  });
  it('navigates to confirmed saved hook', () => {
    draft();
    confirm();
    response.next({ resourceId: 9 });
    response.complete();
    expect(router.navigate).toHaveBeenCalledWith(['/system/hooks', 9]);
  });
  it('keeps rejected drafts editable', () => {
    draft();
    confirm();
    response.error({ status: 400 });
    expect(c.uncertain).toBe(false);
    expect(c.error).toContain('rejected');
    expect(c.pending).toBe(false);
  });
  it('blocks uncertain retry', () => {
    draft();
    confirm();
    response.error({ status: 0 });
    expect(c.uncertain).toBe(true);
    confirm();
    expect(service.createHook).toHaveBeenCalledTimes(1);
  });
  it('times out without uncertain resubmission', fakeAsync(() => {
    draft();
    confirm();
    tick(30001);
    expect(c.uncertain).toBe(true);
    expect(c.pending).toBe(false);
  }));
  it('blocks missing edit ID and changed template', () => {
    setup('edit');
    c.form.patchValue({ name: 'Message Gateway' });
    expect(c.valid).toBe(false);
  });
  it('checks create permission before opening event popup', () => {
    setup();
    grants = ['READ_HOOK'];
    c.addEvent();
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('delete Cancel sends no request', () => {
    setup('view');
    c.remove({} as any);
    close.next(false);
    expect(service.deleteHook).not.toHaveBeenCalled();
  });
  it('rechecks permission before deleting', () => {
    setup('view');
    c.remove({} as any);
    grants = [];
    close.next(true);
    expect(service.deleteHook).not.toHaveBeenCalled();
  });
  it('deletes the reviewed hook only', () => {
    setup('view');
    c.remove({} as any);
    close.next(true);
    expect(service.deleteHook).toHaveBeenCalledWith('8');
  });
  it('filters and pages without touching original rows', () => {
    setup('list');
    c.rows = Array.from({ length: 23 }, (_, i) => ({ ...record, id: i + 1, displayName: 'Hook ' + i }));
    c.move(2);
    expect(c.visibleRows.length).toBe(3);
    c.query = 'Hook 22';
    c.filter();
    expect(c.filtered.length).toBe(1);
    expect(c.page).toBe(0);
    c.size(500);
    expect(c.pageSize).toBe(10);
  });
  it('refreshes list and clears uncertainty', () => {
    setup('list');
    c.uncertain = true;
    c.refresh();
    response.next([]);
    response.complete();
    expect(c.rows.length).toBe(0);
    expect(c.uncertain).toBe(false);
  });
  it('Cancel returns to directory', () => {
    draft();
    c.cancel();
    expect(router.navigate).toHaveBeenCalledWith(['/system/hooks']);
  });
  it('tears down pending requests and route subscription', () => {
    draft();
    confirm();
    c.ngOnDestroy();
    expect(response.observers.length).toBe(0);
    expect(route.observers.length).toBe(0);
  });
});

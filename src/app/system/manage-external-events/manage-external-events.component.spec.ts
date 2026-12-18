import { fakeAsync, tick } from '@angular/core/testing';
import { BehaviorSubject, Subject } from 'rxjs';
import { ManageExternalEventsComponent } from './manage-external-events.component';
describe('External event review workflow', () => {
  let c: ManageExternalEventsComponent;
  let route: BehaviorSubject<any>;
  let read: Subject<any>;
  let write: Subject<any>;
  let close: Subject<any>;
  let service: any;
  let dialog: any;
  let grants: string[];
  let source: any;
  beforeEach(() => {
    source = {
      externalEventConfiguration: [
        { type: 'LoanCreatedBusinessEvent', enabled: false },
        { type: 'ClientCreateBusinessEvent', enabled: true },
      ],
    };
    route = new BehaviorSubject({ events: source });
    read = new Subject();
    write = new Subject();
    close = new Subject();
    grants = ['UPDATE_EXTERNAL_EVENT_CONFIGURATION'];
    service = {
      getExternalEventConfiguration: jasmine.createSpy().and.returnValue(read),
      putExternalEventConfiguration: jasmine.createSpy().and.returnValue(write),
    };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => close, close: jasmine.createSpy() }) };
    c = new ManageExternalEventsComponent(
      { data: route } as any,
      service,
      { getCredentials: () => ({ permissions: grants }) } as any,
      dialog,
    );
    c.ngOnInit();
  });
  afterEach(() => c.ngOnDestroy());
  function change() {
    c.toggle(c.rows[0], false);
  }
  function confirm() {
    change();
    c.review({} as any);
    close.next(true);
  }
  it('sorts copied settings without mutating resolver data', () => {
    expect(c.rows[0].type).toBe('ClientCreateBusinessEvent');
    change();
    expect(source.externalEventConfiguration[1].enabled).toBe(true);
    expect(c.enabledCount).toBe(1);
  });
  it('removes reverted changes from the payload', () => {
    change();
    expect(c.changes.length).toBe(1);
    c.toggle(c.rows[0], true);
    expect(c.changes.length).toBe(0);
    c.review({} as any);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('keeps saved status separate from draft status', () => {
    change();
    expect(c.rows[0].saved).toBe(true);
    expect(c.rows[0].enabled).toBe(false);
  });
  it('discards changes without issuing a write', () => {
    change();
    c.discard();
    expect(c.changes.length).toBe(0);
    expect(service.putExternalEventConfiguration).not.toHaveBeenCalled();
  });
  it('searches and filters across the complete list', () => {
    c.query = ' loan ';
    c.status = 'disabled';
    c.filter();
    expect(c.filtered.length).toBe(1);
    c.resetFilters();
    change();
    c.status = 'changed';
    expect(c.filtered[0].type).toBe('ClientCreateBusinessEvent');
  });
  it('bounds pages and resets paging on filter/size change', () => {
    route.next({
      events: {
        externalEventConfiguration: Array.from({ length: 23 }, (_, i) => ({ type: 'Event' + i, enabled: false })),
      },
    });
    c.move(2);
    expect(c.visibleRows.length).toBe(3);
    c.move(1);
    expect(c.page).toBe(2);
    c.size(25);
    expect(c.page).toBe(0);
    expect(c.visibleRows.length).toBe(23);
    c.size(999);
    expect(c.pageSize).toBe(25);
  });
  it('clamps a changed-only page after a row is reverted', () => {
    route.next({
      events: { externalEventConfiguration: Array.from({ length: 11 }, (_, i) => ({ type: 'E' + i, enabled: false })) },
    });
    c.rows.forEach((row) => c.toggle(row, true));
    c.status = 'changed';
    c.move(1);
    c.toggle(c.visibleRows[0], false);
    expect(c.page).toBe(0);
    expect(c.visibleRows.length).toBe(10);
  });
  it('rejects malformed or duplicate server rows', () => {
    route.next({ events: { externalEventConfiguration: [{ type: 'A', enabled: 'false' }] } });
    expect(c.rows.length).toBe(0);
    expect(c.error).toContain('could not be read');
    route.next({
      events: {
        externalEventConfiguration: [
          { type: 'A', enabled: false },
          { type: 'A', enabled: true },
        ],
      },
    });
    expect(c.rows.length).toBe(0);
  });
  it('supports an empty valid list', () => {
    route.next({ events: { externalEventConfiguration: [] } });
    expect(c.error).toBe('');
    expect(c.pageCount).toBe(1);
  });
  it('blocks mutation without update permission', () => {
    grants = ['READ_EXTERNAL_EVENT_CONFIGURATION'];
    change();
    c.review({} as any);
    expect(c.changes.length).toBe(0);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('accepts administrator permission', () => {
    grants = ['ALL_FUNCTIONS'];
    change();
    expect(c.changes.length).toBe(1);
  });
  it('ignores unknown rows', () => {
    c.toggle({ type: 'Other', enabled: false, saved: false }, true);
    expect(c.changes.length).toBe(0);
  });
  it('Keep editing retains the draft and does not save', () => {
    change();
    c.review({} as any);
    close.next(false);
    expect(c.changes.length).toBe(1);
    expect(c.confirming).toBe(false);
    expect(service.putExternalEventConfiguration).not.toHaveBeenCalled();
  });
  it('submits changed values only', () => {
    confirm();
    const payload = service.putExternalEventConfiguration.calls.mostRecent().args[0];
    expect(Object.keys(payload.externalEventConfigurations)).toEqual(['ClientCreateBusinessEvent']);
    expect(payload.externalEventConfigurations.ClientCreateBusinessEvent).toBe(false);
  });
  it('rechecks permission after confirmation', () => {
    change();
    c.review({} as any);
    grants = [];
    close.next(true);
    expect(service.putExternalEventConfiguration).not.toHaveBeenCalled();
  });
  it('rejects a draft changed after review', () => {
    change();
    c.review({} as any);
    c.rows[0].enabled = true;
    close.next(true);
    expect(service.putExternalEventConfiguration).not.toHaveBeenCalled();
  });
  it('prevents duplicate review/save and refresh during posting', () => {
    confirm();
    c.review({} as any);
    c.refresh();
    c.discard();
    expect(service.putExternalEventConfiguration).toHaveBeenCalledTimes(1);
    expect(service.getExternalEventConfiguration).not.toHaveBeenCalled();
    expect(c.pending).toBe(true);
  });
  it('updates saved state only when response confirms exact changes', () => {
    confirm();
    write.next({ changes: { externalEventConfigurations: { ClientCreateBusinessEvent: false } } });
    write.complete();
    expect(c.changes.length).toBe(0);
    expect(c.notice).toContain('Changes saved');
    expect(c.pending).toBe(false);
  });
  it('does not claim a queued request is applied', () => {
    confirm();
    write.next({ commandId: 1 });
    write.complete();
    expect(c.rows[0].saved).toBe(true);
    expect(c.notice).toContain('approval');
    expect(c.locked).toBe(true);
  });
  it('retains a rejected draft for correction', () => {
    confirm();
    write.error({ status: 400 });
    expect(c.uncertain).toBe(false);
    expect(c.error).toContain('rejected');
    expect(c.changes.length).toBe(1);
    expect(c.pending).toBe(false);
  });
  it('requires readback after an uncertain network failure', () => {
    confirm();
    write.error({ status: 0 });
    expect(c.uncertain).toBe(true);
    c.review({} as any);
    expect(service.putExternalEventConfiguration).toHaveBeenCalledTimes(1);
    c.refresh();
    read.next(source);
    read.complete();
    expect(c.uncertain).toBe(false);
    expect(c.changes.length).toBe(0);
  });
  it('handles save timeout without allowing an uncertain duplicate', fakeAsync(() => {
    confirm();
    tick(30001);
    expect(c.pending).toBe(false);
    expect(c.uncertain).toBe(true);
  }));
  it('does not discard unsaved data on refresh', () => {
    change();
    c.refresh();
    expect(service.getExternalEventConfiguration).not.toHaveBeenCalled();
  });
  it('clears applied notice only after a successful refresh', () => {
    confirm();
    write.next({ commandId: 1 });
    write.complete();
    c.refresh();
    read.next(source);
    read.complete();
    expect(c.notice).toBe('');
    expect(c.loading).toBe(false);
  });
  it('retains uncertainty after a failed read', () => {
    confirm();
    write.error({ status: 503 });
    c.refresh();
    read.error({ status: 500 });
    expect(c.uncertain).toBe(true);
    expect(c.loading).toBe(false);
  });
  it('unsubscribes pending work on destroy and ignores later responses', () => {
    confirm();
    c.ngOnDestroy();
    expect(write.observers.length).toBe(0);
    expect(route.observers.length).toBe(0);
  });
  it('cancels old work when resolver data changes', () => {
    confirm();
    route.next({ events: source });
    expect(write.observers.length).toBe(0);
    expect(c.pending).toBe(false);
  });
});

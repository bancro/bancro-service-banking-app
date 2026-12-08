import { fakeAsync, tick } from '@angular/core/testing';
import { UntypedFormBuilder } from '@angular/forms';
import { BehaviorSubject, Subject, of } from 'rxjs';
import { EntityToEntityMappingComponent } from './entity-to-entity-mapping.component';

describe('Entity mapping workflow', () => {
  let c: EntityToEntityMappingComponent;
  let service: any;
  let route: BehaviorSubject<any>;
  let close: Subject<any>;
  let write: Subject<any>;
  let detail: Subject<any>;
  let dialog: any;
  let grants: string[];
  const mapping = {
    mapId: 9,
    relationId: 1,
    fromId: 1,
    toId: 2,
    fromEntity: 'Head Office',
    toEntity: 'Loan product',
    startDate: [2026, 12, 1],
    endDate: [2027, 1, 1],
  };
  beforeEach(() => {
    grants = ['ALL_FUNCTIONS'];
    close = new Subject();
    write = new Subject();
    detail = new Subject();
    route = new BehaviorSubject({ entityMappings: [1, 2, 3, 4, 5].map((id) => ({ id })) });
    service = {
      getOffices: jasmine.createSpy().and.returnValue(of([{ id: 1, name: 'Head Office' }])),
      getRoles: jasmine.createSpy().and.returnValue(of([{ id: 3, name: 'Reviewer' }])),
      getLoanProducts: jasmine.createSpy().and.returnValue(of([{ id: 2, name: 'Loan product' }])),
      getSavingProducts: jasmine.createSpy().and.returnValue(of([{ id: 4, name: 'Savings product' }])),
      getCharges: jasmine.createSpy().and.returnValue(of([{ id: 5, name: 'Charge' }])),
      getEntitytoEntityData: jasmine.createSpy().and.returnValue(of([mapping])),
      getMapIdData: jasmine.createSpy().and.returnValue(detail),
      createMapping: jasmine.createSpy().and.returnValue(write),
      editMapping: jasmine.createSpy().and.returnValue(write),
      deleteMapping: jasmine.createSpy().and.returnValue(write),
    };
    dialog = {
      open: jasmine
        .createSpy()
        .and.returnValue({
          afterClosed: () => close,
          close: jasmine.createSpy().and.callFake(() => close.next(false)),
        }),
    };
    c = new EntityToEntityMappingComponent({ data: route } as any, service, new UntypedFormBuilder(), dialog, {
      getCredentials: () => ({ permissions: grants }),
    } as any);
    c.ngOnInit();
    c.choose(1);
  });
  afterEach(() => c.ngOnDestroy());
  function add() {
    c.openEditor({} as any);
    c.editor.patchValue({ fromId: 1, toId: 2, startDate: '2026-12-01', endDate: '2027-01-01' });
  }
  it('loads both option lists before querying mappings', () => {
    expect(c.firstOptions[0].id).toBe(1);
    expect(c.secondOptions[0].id).toBe(2);
    expect(service.getEntitytoEntityData).toHaveBeenCalledWith(1, 0, 0);
    expect(c.loading).toBe(false);
  });
  it('uses matching lookup services for all five relationships', () => {
    c.choose(2);
    expect(c.secondOptions[0].id).toBe(4);
    c.choose(3);
    expect(c.secondOptions[0].id).toBe(5);
    c.choose(4);
    expect(c.firstOptions[0].id).toBe(3);
    expect(c.secondOptions[0].id).toBe(2);
    c.choose(5);
    expect(c.secondOptions[0].id).toBe(4);
  });
  it('ignores unknown mapping types', () => {
    c.choose(99);
    expect(c.selected).toBe(1);
  });
  it('waits for both asynchronous option lists', () => {
    const a = new Subject();
    const b = new Subject();
    service.getOffices.and.returnValue(a);
    service.getLoanProducts.and.returnValue(b);
    service.getEntitytoEntityData.calls.reset();
    c.choose(1);
    a.next([{ id: 1 }]);
    a.complete();
    expect(service.getEntitytoEntityData).not.toHaveBeenCalled();
    b.next([{ id: 2 }]);
    b.complete();
    expect(service.getEntitytoEntityData).toHaveBeenCalledTimes(1);
  });
  it('cancels stale lookup responses when scope changes', () => {
    const stale = new Subject();
    service.getLoanProducts.and.returnValue(stale);
    c.choose(1);
    c.choose(2);
    expect(stale.observers.length).toBe(0);
    expect(c.secondOptions[0].id).toBe(4);
  });
  it('clears old rows when filters change', () => {
    c.query = 'Head';
    c.clearResults();
    expect(c.rows.length).toBe(0);
    expect(c.query).toBe('');
  });
  it('rejects unknown filter IDs', () => {
    service.getEntitytoEntityData.calls.reset();
    c.fromId = 999;
    c.loadRows();
    expect(service.getEntitytoEntityData).not.toHaveBeenCalled();
  });
  it('handles lookup failures without stale options', () => {
    const failed = new Subject();
    service.getLoanProducts.and.returnValue(failed);
    c.choose(1);
    failed.error({ status: 500 });
    expect(c.loading).toBe(false);
    expect(c.rows.length).toBe(0);
    expect(c.error).toContain('load mapping options');
  });
  it('does not open empty option forms', () => {
    c.secondOptions = [];
    c.openEditor({} as any);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('waits for actual saved values before opening Edit', () => {
    c.openEditor({} as any, c.rows[0]);
    expect(dialog.open).not.toHaveBeenCalled();
    expect(c.reading).toBe(true);
    detail.next([mapping]);
    detail.complete();
    expect(c.editor.value).toEqual({ fromId: 1, toId: 2, startDate: '2026-12-01', endDate: '2027-01-01' });
    expect(c.changed).toBe(false);
    expect(c.reading).toBe(false);
  });
  it('rejects a detail record from a different relationship', () => {
    c.openEditor({} as any, c.rows[0]);
    detail.next([{ ...mapping, relationId: 2 }]);
    detail.complete();
    expect(dialog.open).not.toHaveBeenCalled();
    expect(c.error).toContain('unavailable');
  });
  it('rejects unknown saved selections', () => {
    c.openEditor({} as any, c.rows[0]);
    detail.next([{ ...mapping, toId: 999 }]);
    detail.complete();
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('reports unavailable detail read', () => {
    c.openEditor({} as any, c.rows[0]);
    detail.error({ status: 404 });
    expect(c.reading).toBe(false);
    expect(c.error).toContain('load this mapping');
  });
  it('Cancel preserves saved rows and issues no command', () => {
    add();
    c.cancelEditor();
    expect(c.editorOpen).toBe(false);
    expect(service.createMapping).not.toHaveBeenCalled();
    expect(c.rows[0]).toEqual(mapping);
  });
  it('validates real dates without timezone shifts', () => {
    expect(c.iso([2026, 12, 1])).toBe('2026-12-01');
    expect(c.iso('2026-02-30')).toBe('');
    expect(c.iso('2026-12-01')).toBe('2026-12-01');
    expect(c.iso('x')).toBe('');
    expect(c.iso(null)).toBe('');
  });
  it('rejects reversed dates and permits an optional start date', () => {
    add();
    c.editor.patchValue({ endDate: '2026-11-30' });
    expect(c.valid).toBe(false);
    c.submit();
    expect(service.createMapping).not.toHaveBeenCalled();
    c.editor.patchValue({ startDate: '', endDate: '2027-01-01' });
    expect(c.valid).toBe(true);
  });
  it('permits optional dates and rejects zero/unknown entities', () => {
    add();
    c.editor.patchValue({ startDate: '', endDate: '' });
    expect(c.valid).toBe(true);
    c.editor.patchValue({ fromId: 0 });
    expect(c.valid).toBe(false);
    c.editor.patchValue({ fromId: 999 });
    expect(c.valid).toBe(false);
  });
  it('creates with known entities and explicit date format', () => {
    add();
    c.submit();
    expect(service.createMapping).toHaveBeenCalledWith(1, {
      fromId: 1,
      toId: 2,
      startDate: '2026-12-01',
      endDate: '2027-01-01',
      dateFormat: 'yyyy-MM-dd',
      locale: 'en',
    });
  });
  it('sends explicit nulls when optional dates are cleared', () => {
    c.openEditor({} as any, c.rows[0]);
    detail.next([mapping]);
    detail.complete();
    c.editor.patchValue({ startDate: '', endDate: '' });
    c.submit();
    expect(service.editMapping.calls.mostRecent().args[1].startDate).toBe(null);
  });
  it('blocks unchanged edits', () => {
    c.openEditor({} as any, c.rows[0]);
    detail.next([mapping]);
    detail.complete();
    c.submit();
    expect(service.editMapping).not.toHaveBeenCalled();
  });
  it('blocks duplicate writes and scope changes while saving', () => {
    add();
    c.submit();
    c.submit();
    c.choose(2);
    c.cancelEditor();
    expect(service.createMapping).toHaveBeenCalledTimes(1);
    expect(c.selected).toBe(1);
    expect(c.editorOpen).toBe(true);
  });
  it('keeps an ordinary rejected draft editable', () => {
    add();
    c.submit();
    write.error({ status: 400 });
    expect(c.editorError).toContain('rejected');
    expect(c.uncertain).toBe(false);
    expect(c.pending).toBe(false);
    expect(c.editor.value.fromId).toBe(1);
  });
  it('requires close and refresh after an uncertain result', () => {
    add();
    c.submit();
    write.error({ status: 0 });
    expect(c.uncertain).toBe(true);
    c.submit();
    expect(service.createMapping).toHaveBeenCalledTimes(1);
    c.cancelEditor();
    c.loadRows();
    expect(c.uncertain).toBe(false);
  });
  it('times out without allowing a repeat write', fakeAsync(() => {
    add();
    c.submit();
    tick(30001);
    expect(c.uncertain).toBe(true);
    expect(c.pending).toBe(false);
  }));
  it('does not claim a queued write is applied', () => {
    add();
    c.submit();
    write.next({ commandId: 1 });
    write.complete();
    expect(c.notice).toContain('approval');
    expect(c.editorOpen).toBe(false);
  });
  it('reports a saved mapping and refreshes explicitly', () => {
    add();
    c.submit();
    write.next({ resourceId: 9 });
    write.complete();
    expect(c.notice).toContain('Mapping saved');
    c.loadRows();
    expect(c.notice).toBe('');
  });
  it('checks create/update access before opening', () => {
    grants = ['READ_ENTITYMAPPING'];
    c.openEditor({} as any);
    c.openEditor({} as any, c.rows[0]);
    expect(dialog.open).not.toHaveBeenCalled();
    expect(service.getMapIdData).not.toHaveBeenCalled();
  });
  it('rechecks permission before saving', () => {
    add();
    grants = [];
    c.submit();
    expect(service.createMapping).not.toHaveBeenCalled();
  });
  it('delete Cancel sends no command', () => {
    c.remove({} as any, c.rows[0]);
    close.next(false);
    expect(service.deleteMapping).not.toHaveBeenCalled();
    expect(c.confirming).toBe(false);
  });
  it('rechecks delete permission at confirmation', () => {
    c.remove({} as any, c.rows[0]);
    grants = [];
    close.next(true);
    expect(service.deleteMapping).not.toHaveBeenCalled();
  });
  it('deletes only the reviewed record', () => {
    c.remove({} as any, c.rows[0]);
    close.next(true);
    expect(service.deleteMapping).toHaveBeenCalledWith(9);
  });
  it('searches and paginates the complete result', () => {
    c.rows = Array.from({ length: 23 }, (_, i) => ({ ...mapping, mapId: i + 1, fromEntity: 'Office ' + i }));
    c.move(2);
    expect(c.visibleRows.length).toBe(3);
    c.query = 'Office 22';
    c.filter();
    expect(c.visibleRows.length).toBe(1);
    expect(c.page).toBe(0);
    c.size(999);
    expect(c.pageSize).toBe(10);
  });
  it('cleans pending work on destroy', () => {
    add();
    c.submit();
    c.ngOnDestroy();
    expect(write.observers.length).toBe(0);
    expect(route.observers.length).toBe(0);
  });
});

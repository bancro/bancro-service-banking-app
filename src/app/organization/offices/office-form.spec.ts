import { fakeAsync, tick } from '@angular/core/testing';
import { of, Subject, BehaviorSubject } from 'rxjs';
import { CreateOfficeComponent } from './create-office/create-office.component';
import { EditOfficeComponent } from './edit-office/edit-office.component';
import { GeneralTabComponent } from './view-office/general-tab/general-tab.component';

describe('Office administration forms', () => {
  let c: CreateOfficeComponent;
  let service: any;
  let dialog: any;
  let router: any;
  let guide: any;
  let settings: any;
  let auth: any;
  let grants: string[];
  let close: Subject<any>;
  let save: Subject<any>;
  let route: any;
  const office = {
    id: 42,
    name: 'QA Office',
    openingDate: [2026, 1, 2],
    externalId: 'QA-ref',
    parentId: 1,
    parentName: 'Head Office',
    allowedParents: [{ id: 1, name: 'Head Office' }],
  };
  beforeEach(() => {
    close = new Subject();
    save = new Subject();
    grants = ['CREATE_OFFICE', 'UPDATE_OFFICE'];
    route = { data: new BehaviorSubject({ offices: office.allowedParents }), snapshot: { params: {} } };
    service = {
      getOffice: jasmine.createSpy().and.returnValue(of(office)),
      createOffice: jasmine.createSpy().and.returnValue(save),
      updateOffice: jasmine.createSpy().and.returnValue(save),
    };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => close, close: jasmine.createSpy() }) };
    router = { navigate: jasmine.createSpy() };
    guide = {};
    settings = { businessDate: new Date(2026, 11, 7), language: { code: 'en' } };
    auth = { getCredentials: () => ({ permissions: grants }) };
    c = new CreateOfficeComponent(route, service, router, dialog, auth, settings, guide);
    c.ngOnInit();
  });
  afterEach(() => c.ngOnDestroy());
  function fill(): void {
    c.draft = { name: ' QA Branch ', externalId: ' QA-branch ', openingDate: '2026-01-02', parentId: 1 };
  }
  function edit(data: any = office): EditOfficeComponent {
    c.ngOnDestroy();
    route = { data: new BehaviorSubject({ officeTemplate: data }), snapshot: { params: { officeId: 42 } } };
    const e = new EditOfficeComponent(route, service, router, dialog, auth, settings, guide);
    e.ngOnInit();
    c = e as any;
    return e;
  }
  it('requires complete create details and a known parent', () => {
    expect(c.valid).toBe(false);
    fill();
    expect(c.valid).toBe(true);
    c.draft.parentId = 99;
    expect(c.valid).toBe(false);
  });
  it('trims names and references only in the payload', () => {
    fill();
    expect(c.payload()).toEqual({
      name: 'QA Branch',
      externalId: 'QA-branch',
      openingDate: '2026-01-02',
      parentId: 1,
      dateFormat: 'yyyy-MM-dd',
      locale: 'en',
    });
    expect(c.draft.name).toBe(' QA Branch ');
  });
  it('matches database name and reference lengths', () => {
    fill();
    c.draft.name = 'a'.repeat(51);
    expect(c.valid).toBe(false);
    c.draft.name = 'a'.repeat(50);
    expect(c.valid).toBe(true);
    c.draft.externalId = 'a'.repeat(101);
    expect(c.valid).toBe(false);
  });
  it('rejects whitespace-only names', () => {
    fill();
    c.draft.name = '  ';
    expect(c.valid).toBe(false);
  });
  it('rejects impossible and future dates', () => {
    fill();
    for (const date of ['2026-02-30', '2026-13-01', '2026-12-08', 'bad']) {
      c.draft.openingDate = date;
      expect(c.valid).toBe(false);
    }
  });
  it('handles leap days without timezone conversion', () => {
    fill();
    c.draft.openingDate = '2024-02-29';
    expect(c.valid).toBe(true);
    c.draft.openingDate = '2025-02-29';
    expect(c.valid).toBe(false);
  });
  it('does not impose an arbitrary year-2000 lower bound', () => {
    fill();
    c.draft.openingDate = '1998-01-02';
    expect(c.valid).toBe(true);
  });
  it('requires a valid business date before submitting', () => {
    fill();
    settings.businessDate = undefined;
    expect(c.valid).toBe(false);
  });
  it('rejects malformed parent templates', () => {
    for (const data of [
      undefined,
      {},
      [{ id: '1', name: 'Office' }],
      [
        { id: 1, name: 'Office' },
        { id: 1, name: 'Duplicate' },
      ],
    ]) {
      c.accept(data);
      expect(c.loaded).toBe(false);
    }
  });
  it('parses API date arrays correctly on edit', () => {
    edit();
    expect(c.draft.openingDate).toBe('2026-01-02');
    expect(c.dirty).toBe(false);
  });
  it('omits unchanged fields from partial edits', () => {
    edit();
    c.draft.name = 'Updated';
    expect(c.payload()).toEqual({ name: 'Updated' });
  });
  it('allows clearing external ID', () => {
    edit();
    c.draft.externalId = '';
    expect(c.payload()).toEqual({ externalId: '' });
  });
  it('does not expose a parent selector for the root office', () => {
    edit({ ...office, parentId: undefined, allowedParents: [] });
    expect(c.parentRequired).toBe(false);
    c.draft.name = 'Root';
    expect(c.payload()).toEqual({ name: 'Root' });
  });
  it('rejects mismatched office IDs', () => {
    edit({ ...office, id: 43 });
    expect(c.loaded).toBe(false);
    expect(c.error).toContain('does not match');
  });
  it('rejects a malformed edit template', () => {
    edit({ ...office, allowedParents: undefined });
    expect(c.loaded).toBe(false);
  });
  it('renders a read-only profile model without requiring parent options', () => {
    c.ngOnDestroy();
    route = {
      data: of({ office: { ...office, allowedParents: undefined } }),
      snapshot: { params: {} },
      parent: { snapshot: { params: { officeId: 42 } } },
    };
    const view = new GeneralTabComponent(route, service, router, dialog, auth, settings, guide);
    view.ngOnInit();
    expect(view.title).toBe('QA Office');
    expect(view.loaded).toBe(true);
    view.review(null);
    expect(dialog.open).not.toHaveBeenCalled();
    view.ngOnDestroy();
  });
  it('requires exact create/update permission', () => {
    fill();
    grants = ['UPDATE_OFFICE'];
    c.review(null);
    expect(dialog.open).not.toHaveBeenCalled();
    edit();
    c.draft.name = 'Updated';
    grants = ['CREATE_OFFICE'];
    c.review(null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('ignores unchanged edits', () => {
    edit();
    c.review(null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('discards the complete draft', () => {
    edit();
    c.draft.name = 'Updated';
    c.discard();
    expect(c.draft.name).toBe('QA Office');
    expect(c.dirty).toBe(false);
  });
  it('dismisses review without saving', () => {
    fill();
    c.review(null);
    close.next(undefined);
    expect(service.createOffice).not.toHaveBeenCalled();
    expect(c.dirty).toBe(true);
  });
  it('rechecks permission after review', () => {
    fill();
    c.review(null);
    grants = [];
    close.next(true);
    expect(service.createOffice).not.toHaveBeenCalled();
  });
  it('rejects changed drafts after review', () => {
    fill();
    c.review(null);
    c.draft.name = 'Other';
    close.next(true);
    expect(service.createOffice).not.toHaveBeenCalled();
  });
  it('rejects changed office identity after review', () => {
    edit();
    c.draft.name = 'Updated';
    c.review(null);
    c.id = 43;
    close.next(true);
    expect(service.updateOffice).not.toHaveBeenCalled();
  });
  it('rejects changed parent choices after review', () => {
    fill();
    c.review(null);
    c.parents = [];
    close.next(true);
    expect(service.createOffice).not.toHaveBeenCalled();
  });
  it('creates only once while pending', () => {
    fill();
    c.review(null);
    c.review(null);
    close.next(true);
    c.review(null);
    expect(dialog.open).toHaveBeenCalledTimes(1);
    expect(service.createOffice).toHaveBeenCalledTimes(1);
  });
  it('updates the selected office with reviewed changes', () => {
    edit();
    c.draft.name = 'Updated';
    c.review(null);
    close.next(true);
    expect(service.updateOffice).toHaveBeenCalledWith('42', { name: 'Updated' });
  });
  it('navigates to persisted details after an accepted resource', () => {
    fill();
    c.review(null);
    close.next(true);
    save.next({ resourceId: 45 });
    expect(router.navigate).toHaveBeenCalledWith(['/organization/offices', 45, 'general']);
  });
  it('keeps approval outcomes distinct from saved records', () => {
    fill();
    c.review(null);
    close.next(true);
    save.next({ commandId: 45 });
    expect(c.notice).toContain('approval');
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('retains a rejected draft', () => {
    fill();
    c.review(null);
    close.next(true);
    save.error({ status: 400 });
    expect(c.uncertain).toBe(false);
    expect(c.draft.name).toBe(' QA Branch ');
  });
  it('blocks blind retries after transport failure', () => {
    fill();
    c.review(null);
    close.next(true);
    save.error({ status: 0 });
    c.review(null);
    expect(c.uncertain).toBe(true);
    expect(service.createOffice).toHaveBeenCalledTimes(1);
  });
  it('times out stalled saves', fakeAsync(() => {
    fill();
    c.review(null);
    close.next(true);
    tick(30001);
    expect(c.pending).toBe(false);
    expect(c.uncertain).toBe(true);
  }));
  it('keeps unsaved edits through ordinary refresh', () => {
    edit();
    c.draft.name = 'Updated';
    c.refresh();
    expect(service.getOffice).not.toHaveBeenCalled();
  });
  it('refreshes edit state after uncertain outcomes', () => {
    edit();
    c.uncertain = true;
    c.refresh();
    expect(c.uncertain).toBe(false);
    expect(service.getOffice).toHaveBeenCalledWith('42', true);
  });
  it('times out stalled reads', fakeAsync(() => {
    edit();
    service.getOffice.and.returnValue(new Subject());
    c.refresh();
    tick(30001);
    expect(c.loading).toBe(false);
    expect(c.loaded).toBe(false);
  }));
  it('blocks navigation during save', () => {
    fill();
    c.review(null);
    close.next(true);
    c.back();
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('continues guided setup through an actual route', () => {
    guide.showOfficeForm = true;
    c.continueSetup();
    expect(guide.showAddEditCurrency).toBe(true);
    expect(router.navigate).toHaveBeenCalledWith(['/organization']);
  });
  it('destroys review without submitting', () => {
    fill();
    c.review(null);
    c.ngOnDestroy();
    close.next(true);
    expect(service.createOffice).not.toHaveBeenCalled();
  });
});

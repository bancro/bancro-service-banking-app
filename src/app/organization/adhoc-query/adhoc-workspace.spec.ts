import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { Subject, of } from 'rxjs';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { OrganizationService } from '../organization.service';
import { CreateAdhocQueryComponent } from './create-adhoc-query/create-adhoc-query.component';
const options = { reportRunFrequencies: [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }, { id: 5 }] };
const record = {
  ...options,
  id: 7,
  name: 'Synthetic job',
  query: 'SELECT 1',
  tableName: 'qa_not_executed',
  tableFields: 'id',
  email: '',
  isActive: false,
  reportRunFrequency: 5,
  reportRunEvery: 3,
};
describe('Ad-hoc administration workflow', () => {
  let c: CreateAdhocQueryComponent;
  let service: any;
  let grants: string[];
  let closed: Subject<any>;
  let result: Subject<any>;
  let dialog: any;
  let router: any;
  beforeEach(() => {
    grants = ['ALL_FUNCTIONS'];
    closed = new Subject();
    result = new Subject();
    service = {
      createAdhocQuery: jasmine.createSpy().and.returnValue(result),
      updateAdhocQuery: jasmine.createSpy().and.returnValue(result),
      deleteAdhocQuery: jasmine.createSpy().and.returnValue(result),
      getAdhocQueries: jasmine.createSpy().and.returnValue(of([])),
      getAdhocQueryTemplate: jasmine.createSpy().and.returnValue(of(options)),
    };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => closed }) };
    router = { navigate: jasmine.createSpy().and.returnValue(Promise.resolve(true)) };
    c = new CreateAdhocQueryComponent(
      { data: of({ adhocQueryTemplate: options }), snapshot: { params: {} } } as any,
      service,
      { getCredentials: () => ({ permissions: grants }) } as any,
      dialog,
      router,
    );
    c.ngOnInit();
  });
  afterEach(() => c.ngOnDestroy());
  function ready(): void {
    c.name = 'Local job';
    c.query = 'SELECT 1';
    c.tableName = 'qa_not_executed';
    c.tableFields = 'id';
  }
  function edit(): void {
    c.mode = 'edit';
    c.accept(record);
    c.name = 'Updated job';
  }
  it('starts inactive with no schedule assumed', () => {
    expect(c.active).toBe(false);
    expect(c.frequency).toBeNull();
  });
  it('requires nonblank fields', () => {
    ready();
    c.name = ' ';
    expect(c.valid).toBe(false);
    c.review(null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('validates each required field', () => {
    for (const field of ['name', 'query', 'tableName', 'tableFields']) {
      ready();
      (c as any)[field] = ' ';
      expect(c.valid).toBe(false);
    }
  });
  it('respects API field limits', () => {
    for (const [field, length] of [
      ['name', 101],
      ['query', 2001],
      ['tableName', 101],
      ['tableFields', 1001],
      ['email', 501],
    ] as any) {
      ready();
      (c as any)[field] = 'a'.repeat(length);
      expect(c.valid).toBe(false);
      (c as any)[field] = '';
    }
  });
  it('accepts optional blank email but rejects malformed email', () => {
    ready();
    expect(c.valid).toBe(true);
    c.email = 'bad-address';
    expect(c.valid).toBe(false);
    c.email = 'local@example.invalid';
    expect(c.valid).toBe(true);
  });
  it('requires positive whole custom interval days', () => {
    ready();
    c.frequency = 5;
    for (const value of [null, 0, -1, 1.5, NaN]) {
      c.every = value;
      expect(c.valid).toBe(false);
    }
    c.every = 2;
    expect(c.valid).toBe(true);
  });
  it('does not send an irrelevant custom interval', () => {
    ready();
    c.frequency = 1;
    c.every = 3;
    expect(c.payload().reportRunEvery).toBeUndefined();
  });
  it('rejects unknown schedule codes', () => {
    ready();
    c.frequency = 99;
    expect(c.valid).toBe(false);
  });
  it('preserves the loaded custom schedule', () => {
    edit();
    expect(c.frequency).toBe(5);
    expect(c.every).toBe(3);
  });
  it('discards edits back to the complete saved record', () => {
    edit();
    c.query = 'SELECT 2';
    c.active = true;
    c.every = 9;
    c.discard();
    expect(c.payload()).toEqual({
      name: record.name,
      query: 'SELECT 1',
      tableName: record.tableName,
      tableFields: 'id',
      email: '',
      isActive: false,
      reportRunFrequency: 5,
      reportRunEvery: 3,
    });
    expect(c.dirty).toBe(false);
  });
  it('does not mutate resolver objects', () => {
    edit();
    c.frequency = 1;
    c.query = 'SELECT 2';
    expect(record.reportRunFrequency).toBe(5);
    expect(record.query).toBe('SELECT 1');
  });
  it('requires create permission for creation', () => {
    ready();
    grants = ['UPDATE_ADHOC'];
    expect(c.valid).toBe(false);
  });
  it('requires update permission for edits', () => {
    edit();
    grants = ['CREATE_ADHOC'];
    expect(c.valid).toBe(false);
  });
  it('allows explicit create permission', () => {
    ready();
    grants = ['CREATE_ADHOC'];
    expect(c.valid).toBe(true);
  });
  it('does not submit on review dismissal', () => {
    ready();
    c.review(null);
    closed.next(undefined);
    expect(service.createAdhocQuery).not.toHaveBeenCalled();
    expect(c.confirming).toBe(false);
  });
  it('sends exact reviewed configuration', () => {
    ready();
    c.review(null);
    closed.next(true);
    expect(service.createAdhocQuery).toHaveBeenCalledWith({
      name: 'Local job',
      query: 'SELECT 1',
      tableName: 'qa_not_executed',
      tableFields: 'id',
      email: '',
      isActive: false,
    });
  });
  it('blocks changes made after review', () => {
    ready();
    c.review(null);
    c.active = true;
    closed.next(true);
    expect(service.createAdhocQuery).not.toHaveBeenCalled();
  });
  it('blocks permissions revoked after review', () => {
    ready();
    c.review(null);
    grants = [];
    closed.next(true);
    expect(service.createAdhocQuery).not.toHaveBeenCalled();
  });
  it('blocks duplicate saves', () => {
    ready();
    c.review(null);
    c.review(null);
    closed.next(true);
    c.review(null);
    expect(dialog.open.calls.count()).toBe(1);
    expect(service.createAdhocQuery.calls.count()).toBe(1);
  });
  it('routes to the created persistent identifier', () => {
    ready();
    c.review(null);
    closed.next(true);
    result.next({ resourceId: 8 });
    result.complete();
    expect(router.navigate).toHaveBeenCalledWith(['/organization/adhoc-query', 8]);
  });
  it('updates the loaded identifier and preserves schedule', () => {
    edit();
    c.review(null);
    closed.next(true);
    expect(service.updateAdhocQuery.calls.mostRecent().args[0]).toBe(7);
    expect(service.updateAdhocQuery.calls.mostRecent().args[1].reportRunEvery).toBe(3);
  });
  it('blocks saving another record after the review opens', () => {
    edit();
    c.review(null);
    c.record = { ...c.record, id: 8 };
    closed.next(true);
    expect(service.updateAdhocQuery).not.toHaveBeenCalled();
  });
  it('does not save an unchanged edit', () => {
    c.mode = 'edit';
    c.accept(record);
    c.review(null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('keeps pending approval separate from persisted success', () => {
    ready();
    c.review(null);
    closed.next(true);
    result.next({ commandId: 9 });
    result.complete();
    expect(c.notice).toContain('awaiting approval');
    expect(router.navigate).not.toHaveBeenCalled();
    expect(c.locked).toBe(true);
  });
  it('locks retry when a create response lacks an identifier', () => {
    ready();
    c.review(null);
    closed.next(true);
    result.next({});
    result.complete();
    expect(c.uncertain).toBe(true);
  });
  it('allows correction after a definitive rejection', () => {
    ready();
    c.review(null);
    closed.next(true);
    result.error({ status: 400 });
    expect(c.locked).toBe(false);
    expect(c.error).toContain('rejected');
  });
  it('locks retries after server errors', () => {
    ready();
    c.review(null);
    closed.next(true);
    result.error({ status: 500 });
    expect(c.uncertain).toBe(true);
  });
  it('locks retries after timeout', fakeAsync(() => {
    ready();
    c.review(null);
    closed.next(true);
    tick(30001);
    expect(c.uncertain).toBe(true);
    expect(c.pending).toBe(false);
  }));
  it('requires delete permission', () => {
    c.mode = 'view';
    c.accept(record);
    grants = ['UPDATE_ADHOC'];
    c.remove(null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('does not remove when popup cancelled', () => {
    c.mode = 'view';
    c.accept(record);
    c.remove(null);
    closed.next(false);
    expect(service.deleteAdhocQuery).not.toHaveBeenCalled();
  });
  it('removes only reviewed identifier', () => {
    c.mode = 'view';
    c.accept(record);
    c.remove(null);
    closed.next(true);
    expect(service.deleteAdhocQuery).toHaveBeenCalledWith('7');
    result.next({ resourceId: 7 });
    expect(router.navigate).toHaveBeenCalledWith(['/organization/adhoc-query']);
  });
  it('blocks removal if identifier changes after review', () => {
    c.mode = 'view';
    c.accept(record);
    c.remove(null);
    c.record = { ...record, id: 8 };
    closed.next(true);
    expect(service.deleteAdhocQuery).not.toHaveBeenCalled();
  });
  it('shows removal awaiting approval', () => {
    c.mode = 'view';
    c.accept(record);
    c.remove(null);
    closed.next(true);
    result.next({ commandId: 7 });
    expect(c.notice).toContain('awaiting approval');
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('rejects malformed loaded form data', () => {
    c.accept(null);
    expect(c.loaded).toBe(false);
    expect(c.error).toContain('could not be read');
  });
  it('searches and sorts a copied query directory', () => {
    c.mode = 'list';
    const entries = [
      { ...record, id: 1, name: 'Beta' },
      { ...record, id: 2, name: 'Alpha' },
    ];
    c.accept(entries);
    expect(c.visibleRows[0].name).toBe('Alpha');
    expect(entries[0].name).toBe('Beta');
    c.search = 'beta';
    expect(c.filtered.length).toBe(1);
  });
  it('bounds directory pagination', () => {
    c.mode = 'list';
    c.accept(Array.from({ length: 12 }, (_, i) => ({ ...record, id: i + 1 })));
    c.setPage(1);
    expect(c.visibleRows.length).toBe(2);
    c.setPage(2);
    expect(c.page).toBe(1);
  });
  it('reloads the directory', () => {
    c.mode = 'list';
    c.reload();
    expect(c.loaded).toBe(true);
    expect(c.entries).toEqual([]);
  });
  it('unsubscribes on navigation', () => {
    ready();
    c.review(null);
    c.ngOnDestroy();
    closed.next(true);
    expect(service.createAdhocQuery).not.toHaveBeenCalled();
  });
});
describe('Ad-hoc review popup', () => {
  let fixture: ComponentFixture<CreateAdhocQueryComponent>;
  let service: any;
  beforeEach(async () => {
    service = { createAdhocQuery: jasmine.createSpy() };
    await TestBed.configureTestingModule({
      declarations: [CreateAdhocQueryComponent],
      providers: [
        { provide: ActivatedRoute, useValue: { data: of({ adhocQueryTemplate: options }) } },
        { provide: OrganizationService, useValue: service },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: ['ALL_FUNCTIONS'] }) } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(CreateAdhocQueryComponent);
    fixture.detectChanges();
    const c = fixture.componentInstance;
    c.name = 'Local job';
    c.query = 'SELECT 1';
    c.tableName = 'qa_not_executed';
    c.tableFields = 'id';
    fixture.detectChanges();
  });
  afterEach(() => TestBed.inject(MatDialog).closeAll());
  it('renders exact query and destination then cancels without saving', fakeAsync(() => {
    const button: HTMLButtonElement = Array.from(
      fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
    ).find((x) => x.textContent.includes('Review and save'));
    button.click();
    fixture.detectChanges();
    tick();
    const dialog: HTMLElement = document.querySelector('[role="dialog"]');
    expect(dialog.textContent).toContain('qa_not_executed');
    expect(dialog.textContent).toContain('SELECT 1');
    expect(dialog.textContent).toContain('Inactive');
    const cancel = Array.from(dialog.querySelectorAll('button')).find((x) => x.textContent.includes('Keep editing'));
    cancel.click();
    flush();
    expect(service.createAdhocQuery).not.toHaveBeenCalled();
  }));
});

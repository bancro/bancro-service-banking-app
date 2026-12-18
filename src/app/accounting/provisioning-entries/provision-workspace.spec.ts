import { BehaviorSubject, Subject, of } from 'rxjs';
import { fakeAsync, tick } from '@angular/core/testing';
import { ProvisioningEntriesComponent } from './provisioning-entries.component';
import { ViewProvisioningEntryComponent } from './view-provisioning-entry/view-provisioning-entry.component';
import { ViewProvisioningJournalEntriesComponent } from './view-provisioning-journal-entries/view-provisioning-journal-entries.component';
import { ProvisionWorkspaceDirective } from './provision-workspace.directive';
import { AccountingService } from '../accounting.service';
for (const mode of ['list', 'detail', 'journal']) {
  describe('Native provision ' + mode, () => {
    let c: ProvisionWorkspaceDirective;
    let route: BehaviorSubject<any>;
    let response: Subject<any>;
    let closed: Subject<any>;
    let post: Subject<any>;
    let service: any;
    let router: any;
    let dialog: any;
    let ref: any;
    let grants: string[];
    let data: any;
    beforeEach(() => {
      response = new Subject();
      closed = new Subject();
      post = new Subject();
      grants = ['ALL_FUNCTIONS'];
      const page = {
        totalFilteredRecords: 21,
        pageItems: [
          {
            id: 4,
            createdUser: 'Test user',
            createdDate: [2026, 12, 3],
            journalEntry: false,
            officeName: 'Branch',
            productName: 'Product',
            amountreserved: 12.5,
          },
        ],
      };
      data = {
        provisioningEntries: page,
        provisioningEntry: { id: 4, journalEntry: false },
        provisioningEntryEntries: page,
        provisioningJournalEntries: page,
        office: [{ id: 1, name: 'Branch' }],
        loanProducts: [{ id: 2, name: 'Product' }],
        provisioningCategories: [{ id: 3, categoryName: 'Current' }],
      };
      route = new BehaviorSubject(data);
      service = {
        getProvisioningEntries: jasmine.createSpy().and.returnValue(response),
        getProvisioningEntryEntries: jasmine.createSpy().and.returnValue(response),
        getProvisioningJournalEntries: jasmine.createSpy().and.returnValue(response),
        getProvisioningEntry: jasmine.createSpy().and.returnValue(of({ id: 4, journalEntry: false })),
        recreateProvisioningEntries: jasmine.createSpy().and.returnValue(post),
        createProvisioningJournalEntries: jasmine.createSpy().and.returnValue(post),
      };
      router = { navigate: jasmine.createSpy() };
      ref = { afterClosed: () => closed, close: jasmine.createSpy() };
      dialog = { open: jasmine.createSpy().and.returnValue(ref) };
      const args: [any, any, any, any, any] = [
        service,
        { data: route, snapshot: { paramMap: { get: () => '4' } } },
        router,
        dialog,
        { getCredentials: () => ({ permissions: grants }) },
      ];
      c =
        mode === 'list'
          ? new ProvisioningEntriesComponent(...args)
          : mode === 'detail'
          ? new ViewProvisioningEntryComponent(...args)
          : new ViewProvisioningJournalEntriesComponent(...args);
      c.ngOnInit();
    });
    afterEach(() => c.ngOnDestroy());
    function fetchSpy() {
      return mode === 'list'
        ? service.getProvisioningEntries
        : mode === 'detail'
        ? service.getProvisioningEntryEntries
        : service.getProvisioningJournalEntries;
    }
    it('reads actual resolver names and preserves the server count', () => {
      expect(c.rows.length).toBe(1);
      expect(c.total).toBe(21);
      expect(c.officeData[0].name).toBe('Branch');
      expect(c.categoryData[0].categoryName).toBe('Current');
      expect(c.date(c.rows[0].createdDate)).toBe('2026-12-03');
    });
    it('requests backend pages and retains full-result counts', () => {
      c.setPage(1);
      const args = fetchSpy().calls.mostRecent().args;
      expect(args.slice(mode === 'list' ? 0 : 1, mode === 'list' ? 2 : 3)).toEqual([1, 10]);
      expect(c.rows.length).toBe(0);
      response.next({ totalFilteredRecords: 21, pageItems: [{ id: 15 }] });
      response.complete();
      expect(c.start).toBe(11);
      expect(c.end).toBe(20);
      expect(c.rows[0].id).toBe(15);
    });
    it('rejects unsupported page sizes and negative or out-of-range pages', () => {
      c.setSize(1000);
      c.setPage(-1);
      c.setPage(3);
      expect(fetchSpy()).not.toHaveBeenCalled();
      c.setSize(25);
      expect(c.pageSize).toBe(25);
      expect(c.page).toBe(0);
    });
    it('labels local filtering separately and never changes server totals', () => {
      c.search = 'missing';
      expect(c.visibleRows).toEqual([]);
      expect(c.total).toBe(21);
      c.search = 'test USER';
      expect(c.visibleRows.length).toBe(1);
      expect(data.provisioningEntries.pageItems.length).toBe(1);
    });
    it('clears stale rows and ends loading after a read failure', () => {
      c.load();
      response.error({ status: 500 });
      expect(c.rows).toEqual([]);
      expect(c.total).toBe(0);
      expect(c.loading).toBe(false);
      expect(c.error).toContain('Refresh');
    });
    it('handles empty resolver payloads safely', () => {
      route.next({});
      expect(c.rows).toEqual([]);
      expect(c.total).toBe(0);
      expect(c.officeData).toEqual([]);
    });
    it('cancels stale route responses', () => {
      c.load();
      route.next({
        ...data,
        provisioningEntries: { pageItems: [], totalFilteredRecords: 0 },
        provisioningEntryEntries: { pageItems: [], totalFilteredRecords: 0 },
        provisioningJournalEntries: { pageItems: [], totalFilteredRecords: 0 },
      });
      response.next({ pageItems: [{ id: 99 }], totalFilteredRecords: 1 });
      response.complete();
      expect(c.rows).toEqual([]);
    });
    it('ends a stalled read on timeout', fakeAsync(() => {
      c.load();
      tick(30001);
      expect(c.loading).toBe(false);
      expect(c.error).toContain('Unable');
    }));
    if (mode !== 'journal') {
      it('checks exact permissions and blocks already-posted runs', () => {
        grants = ['CREATE_PROVISIONJOURNALENTRIES'];
        expect(c.canAct({ id: 4, journalEntry: false }, 'journal')).toBe(true);
        expect(c.canAct({ id: 4, journalEntry: false }, 'recreate')).toBe(false);
        expect(c.canAct({ id: 4, journalEntry: true }, 'journal')).toBe(false);
        grants = ['RECREATE_PROVISIONENTRIES'];
        expect(c.canAct({ id: 4, journalEntry: false }, 'recreate')).toBe(true);
      });
      it('opens one review and cancels without a request', () => {
        const row = { id: 4, journalEntry: false };
        c.review(row, 'recreate', {} as any);
        c.review(row, 'recreate', {} as any);
        expect(dialog.open).toHaveBeenCalledTimes(1);
        closed.next(undefined);
        expect(service.recreateProvisioningEntries).not.toHaveBeenCalled();
      });
      it('rechecks saved state before changing a provision', () => {
        service.getProvisioningEntry.and.returnValue(of({ id: 4, journalEntry: true }));
        c.review({ id: 4, journalEntry: false }, 'journal', {} as any);
        closed.next(true);
        expect(service.createProvisioningJournalEntries).not.toHaveBeenCalled();
        expect(c.uncertain).toBe(true);
      });
      it('rechecks permissions after review', () => {
        c.review({ id: 4, journalEntry: false }, 'recreate', {} as any);
        grants = [];
        closed.next(true);
        expect(service.getProvisioningEntry).not.toHaveBeenCalled();
        expect(service.recreateProvisioningEntries).not.toHaveBeenCalled();
      });
      it('posts once and keeps queued approval distinct from success', () => {
        const row = { id: 4, journalEntry: false };
        c.review(row, 'recreate', {} as any);
        closed.next(true);
        closed.complete();
        expect(service.recreateProvisioningEntries).toHaveBeenCalledWith('4');
        expect(c.pending).toBe(true);
        c.review(row, 'recreate', {} as any);
        post.next({ commandId: 1 });
        post.complete();
        expect(c.notice).toContain('approval');
        expect(row.journalEntry).toBe(false);
        expect(c.canAct(row, 'recreate')).toBe(false);
      });
      it('recognizes queued journal approval even when the response contains the provision ID', () => {
        const row = { id: 4, journalEntry: false };
        c.review(row, 'journal', {} as any);
        closed.next(true);
        closed.complete();
        post.next({ commandId: 5608, resourceId: 4, rollbackTransaction: true });
        post.complete();
        expect(c.notice).toContain('Awaiting independent approval');
        expect(c.canAct(row, 'journal')).toBe(false);
        expect(row.journalEntry).toBe(false);
      });
      it('requires successful refresh after an uncertain action', () => {
        const row = { id: 4, journalEntry: false };
        c.review(row, 'journal', {} as any);
        closed.next(true);
        post.error({ status: 500 });
        expect(c.uncertain).toBe(true);
        expect(c.canAct(row, 'journal')).toBe(false);
        c.load();
        response.next({ pageItems: [], totalFilteredRecords: 0 });
        response.complete();
        expect(c.uncertain).toBe(false);
      });
    }
    if (mode === 'detail') {
      it('sends ID filters to the backend and retains applied filters while paging', () => {
        c.officeId = '1';
        c.productId = '2';
        c.categoryId = '3';
        c.applyFilters();
        expect(service.getProvisioningEntryEntries).toHaveBeenCalledWith('4', 0, 10, {
          officeId: '1',
          productId: '2',
          categoryId: '3',
        });
        response.next({ pageItems: [], totalFilteredRecords: 21 });
        response.complete();
        c.officeId = '';
        c.setPage(1);
        expect(service.getProvisioningEntryEntries.calls.mostRecent().args[3].officeId).toBe('1');
      });
      it('rejects forged filter choices', () => {
        c.officeId = '999';
        c.applyFilters();
        expect(service.getProvisioningEntryEntries).not.toHaveBeenCalled();
        expect(c.error).toContain('available');
      });
    }
  });
}
describe('Provision backend query contracts', () => {
  let service: AccountingService;
  let http: any;
  beforeEach(() => {
    http = { get: jasmine.createSpy().and.returnValue(of({})) };
    service = new AccountingService(http);
  });
  it('bounds list requests even for invalid page inputs', () => {
    service.getProvisioningEntries(-1, 999);
    const p = http.get.calls.mostRecent().args[1].params;
    expect(p.get('offset')).toBe('0');
    expect(p.get('limit')).toBe('10');
  });
  it('passes entry ID, pagination and only supported report filters', () => {
    service.getProvisioningEntryEntries('4', 2, 25, { officeId: '1', productId: '2', categoryId: '3', unknown: 'bad' });
    const p = http.get.calls.mostRecent().args[1].params;
    expect(p.get('entryId')).toBe('4');
    expect(p.get('offset')).toBe('50');
    expect(p.get('officeId')).toBe('1');
    expect(p.get('categoryId')).toBe('3');
    expect(p.has('unknown')).toBe(false);
  });
  it('bounds provision journal requests', () => {
    service.getProvisioningJournalEntries('4', 1, 10);
    const p = http.get.calls.mostRecent().args[1].params;
    expect(p.get('entryId')).toBe('4');
    expect(p.get('offset')).toBe('10');
  });
});

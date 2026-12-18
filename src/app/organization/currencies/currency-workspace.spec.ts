import { fakeAsync, tick } from '@angular/core/testing';
import { of, Subject, BehaviorSubject } from 'rxjs';
import { ManageCurrenciesComponent } from './manage-currencies/manage-currencies.component';
import { CurrenciesComponent } from './currencies.component';

describe('Currency administration', () => {
  let c: ManageCurrenciesComponent;
  let service: any;
  let dialog: any;
  let router: any;
  let guide: any;
  let grants: string[];
  let close: Subject<any>;
  let save: Subject<any>;
  let data: any;
  let route: any;
  beforeEach(() => {
    data = {
      selectedCurrencyOptions: [
        { code: 'NGN', name: 'Nigerian Naira' },
        { code: 'USD', name: 'US Dollar' },
      ],
      currencyOptions: [{ code: 'EUR', name: 'Euro' }],
    };
    close = new Subject();
    save = new Subject();
    grants = ['UPDATE_CURRENCY'];
    route = {
      data: new BehaviorSubject({ currencies: data }),
      parent: { data: new BehaviorSubject({ currencies: data }) },
    };
    service = {
      getCurrencies: jasmine.createSpy().and.returnValue(of(data)),
      updateCurrencies: jasmine.createSpy().and.returnValue(save),
    };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => close, close: jasmine.createSpy() }) };
    router = { navigate: jasmine.createSpy() };
    guide = {};
    c = new ManageCurrenciesComponent(
      route,
      service,
      router,
      dialog,
      { getCredentials: () => ({ permissions: grants }) } as any,
      guide,
    );
    c.ngOnInit();
  });
  afterEach(() => c.ngOnDestroy());
  function add(): void {
    c.addition = 'EUR';
    c.add();
  }
  it('combines selected and available API options without mutating resolver data', () => {
    expect(c.options.length).toBe(3);
    add();
    expect(data.selectedCurrencyOptions.length).toBe(2);
    expect(c.saved).toEqual(['NGN', 'USD']);
  });
  it('directory reads its own route and cannot edit', () => {
    const directory = new CurrenciesComponent(
      route,
      service,
      router,
      dialog,
      { getCredentials: () => ({ permissions: grants }) } as any,
      guide,
    );
    directory.ngOnInit();
    directory.addition = 'EUR';
    directory.add();
    directory.remove('NGN');
    expect(directory.saved.length).toBe(2);
    expect(directory.draft).toEqual(directory.saved);
    directory.ngOnDestroy();
  });
  it('rejects incomplete or duplicate API records', () => {
    for (const value of [
      undefined,
      {},
      { selectedCurrencyOptions: [], currencyOptions: [{ code: 'EUR' }] },
      {
        selectedCurrencyOptions: [data.selectedCurrencyOptions[0], data.selectedCurrencyOptions[0]],
        currencyOptions: [],
      },
    ]) {
      c.accept(value);
      expect(c.loaded).toBe(false);
    }
  });
  it('accepts an empty configuration but requires a selection before save', () => {
    c.accept({ selectedCurrencyOptions: [], currencyOptions: data.currencyOptions });
    expect(c.loaded).toBe(true);
    expect(c.valid).toBe(false);
    add();
    expect(c.valid).toBe(true);
  });
  it('searches by code and name with whitespace normalization', () => {
    c.query = ' ngn ';
    expect(c.filtered.map((x) => x.code)).toEqual(['NGN']);
    c.query = 'dollar';
    expect(c.filtered.map((x) => x.code)).toEqual(['USD']);
  });
  it('sorts currency names in both directions', () => {
    expect(c.rows[0].code).toBe('NGN');
    c.sort();
    expect(c.rows[0].code).toBe('USD');
  });
  it('pages and clamps navigation', () => {
    c.pageSize = 1;
    c.move(1);
    expect(c.rows[0].code).toBe('USD');
    c.move(10);
    expect(c.page).toBe(1);
    c.move(-10);
    expect(c.page).toBe(0);
  });
  it('resets page on search and sort', () => {
    c.page = 3;
    c.search();
    expect(c.page).toBe(0);
    c.page = 3;
    c.sort();
    expect(c.page).toBe(0);
  });
  it('adds only known unselected currency codes', () => {
    c.addition = 'UNKNOWN';
    c.add();
    expect(c.draft.length).toBe(2);
    c.addition = 'NGN';
    c.add();
    expect(c.draft.length).toBe(2);
    add();
    expect(c.added).toEqual(['EUR']);
  });
  it('removes locally without calling the API and clamps the page', () => {
    c.pageSize = 1;
    c.page = 1;
    c.remove('USD');
    expect(c.page).toBe(0);
    expect(c.removed).toEqual(['USD']);
    expect(service.updateCurrencies).not.toHaveBeenCalled();
  });
  it('discards all draft changes', () => {
    add();
    c.remove('NGN');
    c.discard();
    expect(c.draft).toEqual(['NGN', 'USD']);
    expect(c.dirty).toBe(false);
  });
  it('requires the exact update grant', () => {
    grants = ['UPDATE_USER'];
    add();
    c.remove('NGN');
    c.review(null);
    expect(c.dirty).toBe(false);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('accepts ALL_FUNCTIONS for management', () => {
    grants = ['ALL_FUNCTIONS'];
    add();
    expect(c.dirty).toBe(true);
  });
  it('does not review unchanged or empty selections', () => {
    c.review(null);
    c.draft = [];
    c.review(null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('rejects unknown and duplicate draft codes', () => {
    c.draft = ['UNKNOWN'];
    c.review(null);
    c.draft = ['NGN', 'NGN'];
    c.review(null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('does not save after dismissal', () => {
    add();
    c.review(null);
    close.next(undefined);
    expect(service.updateCurrencies).not.toHaveBeenCalled();
    expect(c.added).toEqual(['EUR']);
  });
  it('rechecks permission after confirmation', () => {
    add();
    c.review(null);
    grants = [];
    close.next(true);
    expect(service.updateCurrencies).not.toHaveBeenCalled();
  });
  it('rejects a draft changed after review', () => {
    add();
    c.review(null);
    c.draft = ['EUR'];
    close.next(true);
    expect(service.updateCurrencies).not.toHaveBeenCalled();
  });
  it('rejects changed saved configuration after review', () => {
    add();
    c.review(null);
    c.saved = ['NGN'];
    close.next(true);
    expect(service.updateCurrencies).not.toHaveBeenCalled();
  });
  it('rejects changed options after review', () => {
    add();
    c.review(null);
    c.options[0].name = 'Changed';
    close.next(true);
    expect(service.updateCurrencies).not.toHaveBeenCalled();
  });
  it('submits the whole reviewed set once and does not optimistically mutate saved state', () => {
    add();
    c.review(null);
    c.review(null);
    expect(dialog.open).toHaveBeenCalledTimes(1);
    close.next(true);
    c.review(null);
    expect(service.updateCurrencies).toHaveBeenCalledWith(['EUR', 'NGN', 'USD']);
    expect(service.updateCurrencies).toHaveBeenCalledTimes(1);
    expect(c.saved).toEqual(['NGN', 'USD']);
  });
  it('blocks edits and navigation while saving', () => {
    add();
    c.review(null);
    close.next(true);
    c.remove('NGN');
    c.discard();
    c.back();
    expect(c.draft.length).toBe(3);
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('requires readback after accepted command', () => {
    add();
    c.review(null);
    close.next(true);
    save.next({ resourceId: 1 });
    save.complete();
    expect(c.notice).toContain('Refresh');
    c.refresh();
    expect(c.notice).toBe('');
    expect(c.draft).toEqual(['NGN', 'USD']);
  });
  it('distinguishes approval from a saved configuration', () => {
    add();
    c.review(null);
    close.next(true);
    save.next({ commandId: 4 });
    expect(c.notice).toContain('approval');
    expect(c.saved).toEqual(['NGN', 'USD']);
  });
  it('retains draft after a rejected request', () => {
    add();
    c.review(null);
    close.next(true);
    save.error({ status: 400 });
    expect(c.uncertain).toBe(false);
    expect(c.draft.length).toBe(3);
    expect(c.error).toContain('rejected');
  });
  it('blocks blind retry after transport failure', () => {
    add();
    c.review(null);
    close.next(true);
    save.error({ status: 0 });
    expect(c.uncertain).toBe(true);
    c.review(null);
    expect(service.updateCurrencies).toHaveBeenCalledTimes(1);
  });
  it('times out a stalled save and requires readback', fakeAsync(() => {
    add();
    c.review(null);
    close.next(true);
    tick(30001);
    expect(c.pending).toBe(false);
    expect(c.uncertain).toBe(true);
  }));
  it('protects unsaved draft from ordinary refresh', () => {
    add();
    c.refresh();
    expect(service.getCurrencies).not.toHaveBeenCalled();
  });
  it('clears uncertain state only after a valid readback', () => {
    c.uncertain = true;
    service.getCurrencies.and.returnValue(of({}));
    c.refresh();
    expect(c.uncertain).toBe(true);
    service.getCurrencies.and.returnValue(of(data));
    c.refresh();
    expect(c.uncertain).toBe(false);
  });
  it('times out a stalled read without enabling stale data', fakeAsync(() => {
    service.getCurrencies.and.returnValue(new Subject());
    c.refresh();
    tick(30001);
    expect(c.loading).toBe(false);
    expect(c.loaded).toBe(false);
    expect(c.error).toContain('could not be loaded');
  }));
  it('continues guided setup using real routes without popover anchors', () => {
    guide.showCurrencyForm = true;
    expect(c.guided).toBe(true);
    c.finishGuide();
    expect(guide.showCreateHoliday).toBe(true);
    expect(guide.showCurrencyForm).toBe(false);
    expect(router.navigate).toHaveBeenCalledWith(['/organization']);
  });
  it('closes the review on destroy without submitting', () => {
    add();
    c.review(null);
    c.ngOnDestroy();
    close.next(true);
    expect(service.updateCurrencies).not.toHaveBeenCalled();
  });
});

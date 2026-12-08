import { fakeAsync, tick } from '@angular/core/testing';
import { BehaviorSubject, Subject, of } from 'rxjs';
import { CriteriaWorkspaceDirective } from './criteria-workspace.directive';
import { CreateLoanProvisioningCriteriaComponent } from './create-loan-provisioning-criteria/create-loan-provisioning-criteria.component';
import { EditLoanProvisioningCriteriaComponent } from './edit-loan-provisioning-criteria/edit-loan-provisioning-criteria.component';
import { ViewLoanProvisioningCriteriaComponent } from './view-loan-provisioning-criteria/view-loan-provisioning-criteria.component';
import { LoanProvisioningCriteriaComponent } from './loan-provisioning-criteria.component';

describe('Provisioning criteria workflow', () => {
  let c: CriteriaWorkspaceDirective;
  let service: any;
  let router: any;
  let dialog: any;
  let result: Subject<any>;
  let close: Subject<any>;
  let grants: string[];
  let data: any;
  const products = [
    { id: 2, name: 'Local loan' },
    { id: 3, name: 'Other loan' },
  ];
  const accounts = [
    { id: 4, name: 'Provision liability', type: { value: 'LIABILITY' } },
    { id: 5, name: 'Provision expense', type: { value: 'EXPENSE' } },
    { id: 6, name: 'Asset', type: { value: 'ASSET' } },
  ];
  const definitions = [
    {
      id: 11,
      categoryId: 1,
      categoryName: 'Standard',
      minAge: 0,
      maxAge: 30,
      provisioningPercentage: 0,
      liabilityAccount: 4,
      expenseAccount: 5,
    },
    {
      id: 12,
      categoryId: 2,
      categoryName: 'Loss',
      minAge: 31,
      maxAge: 365,
      provisioningPercentage: 100,
      liabilityAccount: 4,
      expenseAccount: 5,
    },
  ];
  const record = { criteriaId: 7, criteriaName: 'Local criteria', definitions, loanProducts: [products[0]] };
  beforeEach(() => {
    result = new Subject();
    close = new Subject();
    grants = ['ALL_FUNCTIONS'];
    data = {
      loanProvisioningCriterias: [record],
      loanProvisioningCriteria: record,
      loanProvisioningCriteriaTemplate: {
        definitions: definitions.map((d) => ({ categoryId: d.categoryId, categoryName: d.categoryName })),
        loanProducts: products,
        glAccounts: accounts,
      },
      loanProvisioningCriteriaAndTemplate: {
        ...record,
        loanProducts: [products[1]],
        selectedLoanProducts: [products[0]],
        glAccounts: accounts,
      },
    };
    service = {
      createProvisioningCriteria: jasmine.createSpy().and.returnValue(result),
      updateProvisioningCriteria: jasmine.createSpy().and.returnValue(result),
      deleteProvisioningCriteria: jasmine.createSpy().and.returnValue(result),
      getProvisioningCriterias: jasmine.createSpy().and.returnValue(of([record])),
      getProvisioningCriteria: jasmine.createSpy().and.returnValue(of(data.loanProvisioningCriteriaAndTemplate)),
    };
    router = { navigate: jasmine.createSpy() };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => close, close: jasmine.createSpy() }) };
  });
  afterEach(() => c?.ngOnDestroy());
  function setup(mode: string = 'edit') {
    const Type =
      mode === 'create'
        ? CreateLoanProvisioningCriteriaComponent
        : mode === 'edit'
        ? EditLoanProvisioningCriteriaComponent
        : mode === 'view'
        ? ViewLoanProvisioningCriteriaComponent
        : LoanProvisioningCriteriaComponent;
    c = new Type(
      { data: new BehaviorSubject(data), snapshot: { params: { id: '7' } } } as any,
      service,
      router,
      dialog,
      { getCredentials: () => ({ permissions: grants }) } as any,
    );
    c.ngOnInit();
  }
  function draft() {
    setup();
    c.name = 'Revised criteria';
  }
  function send() {
    c.review(null);
    close.next(true);
  }
  it('reads current product assignments without changing resolver data', () => {
    setup();
    expect(c.productIds).toEqual([2]);
    expect(c.products.length).toBe(2);
    c.definitions[0].minAge = 4;
    expect(definitions[0].minAge).toBe(0);
  });
  it('presents saved bands by arrears age without reordering resolver data', () => {
    data.loanProvisioningCriteriaAndTemplate.definitions = [...definitions].reverse();
    setup();
    expect(c.definitions.map((d) => d.minAge)).toEqual([0, 31]);
    expect(data.loanProvisioningCriteriaAndTemplate.definitions[0].minAge).toBe(31);
    expect(c.dirty).toBe(false);
  });
  it('requires the backend create permission, not the legacy alias', () => {
    setup('create');
    grants = ['CREATE_PROVISIONING_CRITERIA'];
    expect(c.canSave).toBe(false);
    grants = ['CREATE_PROVISIONCRITERIA'];
    expect(c.canSave).toBe(true);
  });
  it('requires the backend update permission', () => {
    setup();
    grants = ['UPDATE_CRITERIA'];
    expect(c.canSave).toBe(false);
    grants = ['UPDATE_PROVISIONCRITERIA'];
    expect(c.canSave).toBe(true);
  });
  it('requires nonblank names within the server length limit', () => {
    draft();
    c.name = ' ';
    expect(c.valid).toBe(false);
    c.name = 'X'.repeat(201);
    expect(c.valid).toBe(false);
  });
  it('requires explicit product selection', () => {
    draft();
    c.productIds = [];
    expect(c.valid).toBe(false);
  });
  it('rejects unavailable product ids', () => {
    draft();
    c.productIds = [999];
    expect(c.valid).toBe(false);
  });
  it('does not silently assign all products on name-only edits', () => {
    draft();
    expect(c.payload().loanProducts).toEqual([{ id: 2 }]);
  });
  it('retains definition ids during edit and omits them during create', () => {
    draft();
    expect(c.payload().definitions[0].id).toBe(11);
    c.mode = 'create';
    expect(c.payload().definitions[0].id).toBeUndefined();
  });
  it('does not send response-only account names or product metadata', () => {
    draft();
    expect(c.payload().definitions[0].categoryName).toBeUndefined();
    expect(c.payload().loanProducts[0].name).toBeUndefined();
  });
  it('rejects reversed, fractional and negative day bands', () => {
    draft();
    for (const min of [-1, 0.5, 31]) {
      c.definitions[0].minAge = min;
      expect(c.valid).toBe(false);
    }
  });
  it('rejects equal age limits', () => {
    draft();
    c.definitions[0].maxAge = 0;
    expect(c.valid).toBe(false);
  });
  it('rejects inclusive band overlaps', () => {
    draft();
    c.definitions[1].minAge = 30;
    expect(c.valid).toBe(false);
  });
  it('accepts zero provisioning and contiguous non-overlapping bands', () => {
    draft();
    expect(c.valid).toBe(true);
  });
  it('rejects blank, negative and nonfinite percentages', () => {
    draft();
    for (const value of [null, -1, NaN, Infinity]) {
      c.definitions[0].provisioningPercentage = value;
      expect(c.valid).toBe(false);
    }
  });
  it('rejects accounts of the wrong type', () => {
    draft();
    c.definitions[0].liabilityAccount = 6;
    expect(c.valid).toBe(false);
  });
  it('does not allow disabled account selections', () => {
    draft();
    c.accounts = c.accounts.map((a) => ({ ...a, disabled: a.id === 4 }));
    expect(c.valid).toBe(false);
  });
  it('filters products without dropping selected assignments', () => {
    draft();
    c.productQuery = 'Other';
    expect(c.filteredProducts.map((x) => x.id)).toEqual([3]);
    expect(c.productIds).toEqual([2]);
  });
  it('deduplicates product selection', () => {
    draft();
    c.toggleProduct(3, true);
    c.toggleProduct(3, true);
    expect(c.productIds).toEqual([2, 3]);
    c.toggleProduct(3, false);
    expect(c.productIds).toEqual([2]);
  });
  it('does not mutate a category when its popup is cancelled', () => {
    draft();
    c.editDefinition(null, 0);
    c.definitionDraft.provisioningPercentage = 12;
    close.next(undefined);
    expect(c.definitions[0].provisioningPercentage).toBe(0);
  });
  it('applies a valid category edit locally before final review', () => {
    draft();
    c.editDefinition(null, 0);
    c.definitionDraft.provisioningPercentage = 12;
    close.next(true);
    expect(c.definitions[0].provisioningPercentage).toBe(12);
    expect(service.updateProvisioningCriteria).not.toHaveBeenCalled();
  });
  it('rejects overlap inside the category popup', () => {
    draft();
    c.editDefinition(null, 0);
    c.definitionDraft.maxAge = 31;
    expect(c.definitionDraftValid).toBe(false);
    close.next(true);
    expect(c.definitions[0].maxAge).toBe(30);
  });
  it('blocks category edits after permission is removed', () => {
    draft();
    c.editDefinition(null, 0);
    c.definitionDraft.provisioningPercentage = 12;
    grants = [];
    close.next(true);
    expect(c.definitions[0].provisioningPercentage).toBe(0);
  });
  it('requires a changed valid draft before review', () => {
    setup();
    c.review(null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('does not submit when review is dismissed', () => {
    draft();
    c.review(null);
    close.next(undefined);
    expect(service.updateProvisioningCriteria).not.toHaveBeenCalled();
  });
  it('submits the reviewed definition ids and explicit assignments', () => {
    draft();
    send();
    expect(service.updateProvisioningCriteria).toHaveBeenCalledWith(7, c.payload());
  });
  it('creates through the create endpoint', () => {
    draft();
    c.mode = 'create';
    send();
    expect(service.createProvisioningCriteria).toHaveBeenCalledWith(c.payload());
  });
  it('rechecks permission and draft after review', () => {
    draft();
    c.review(null);
    grants = [];
    close.next(true);
    expect(service.updateProvisioningCriteria).not.toHaveBeenCalled();
  });
  it('rejects changed drafts after review', () => {
    draft();
    c.review(null);
    c.name = 'Changed after review';
    close.next(true);
    expect(service.updateProvisioningCriteria).not.toHaveBeenCalled();
  });
  it('blocks duplicate reviews and saves', () => {
    draft();
    c.review(null);
    c.review(null);
    expect(dialog.open).toHaveBeenCalledTimes(1);
    close.next(true);
    c.review(null);
    expect(service.updateProvisioningCriteria).toHaveBeenCalledTimes(1);
  });
  it('navigates to saved details after success', () => {
    draft();
    send();
    result.next({ resourceId: 7 });
    expect(router.navigate).toHaveBeenCalledWith(['/organization/provisioning-criteria', 7]);
  });
  it('retains pending approval without claiming it is applied', () => {
    draft();
    send();
    result.next({ commandId: 8 });
    expect(c.notice).toContain('approval');
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('locks retries on a mismatched response', () => {
    draft();
    send();
    result.next({ resourceId: 99 });
    expect(c.uncertain).toBe(true);
  });
  it('retains draft after rejected submission', () => {
    draft();
    send();
    result.error({ status: 400 });
    expect(c.name).toBe('Revised criteria');
    expect(c.uncertain).toBe(false);
  });
  it('locks retries on timeout', fakeAsync(() => {
    draft();
    send();
    tick(30001);
    expect(c.uncertain).toBe(true);
    expect(c.pending).toBe(false);
  }));
  it('does not overwrite unsaved edits with refresh', () => {
    draft();
    c.refresh();
    expect(service.getProvisioningCriteria).not.toHaveBeenCalled();
  });
  it('refreshes after an uncertain result', () => {
    draft();
    c.uncertain = true;
    c.refresh();
    expect(c.name).toBe('Local criteria');
    expect(c.uncertain).toBe(false);
  });
  it('does not navigate away during a save', () => {
    draft();
    send();
    c.back();
    c.cancel();
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('cancels an edit to its detail view', () => {
    draft();
    c.cancel();
    expect(router.navigate).toHaveBeenCalledWith(['/organization/provisioning-criteria', 7]);
  });
  it('blocks deletion under the obsolete permission alias', () => {
    setup('view');
    grants = ['DELETE_CRITERIA'];
    c.review(null);
    expect(dialog.open).not.toHaveBeenCalled();
  });
  it('dismisses deletion without a request', () => {
    setup('view');
    c.review(null);
    close.next(undefined);
    expect(service.deleteProvisioningCriteria).not.toHaveBeenCalled();
  });
  it('deletes only the reviewed criteria with the correct permission', () => {
    setup('view');
    grants = ['DELETE_PROVISIONCRITERIA'];
    send();
    expect(service.deleteProvisioningCriteria).toHaveBeenCalledWith('7');
  });
  it('rejects route/record identity mismatches', () => {
    data.loanProvisioningCriteria = { ...record, criteriaId: 8 };
    setup('view');
    expect(c.loaded).toBe(false);
  });
  it('rejects malformed template data', () => {
    data.loanProvisioningCriteriaTemplate = {};
    setup('create');
    expect(c.loaded).toBe(false);
  });
  it('rejects edit definitions lacking persistent ids', () => {
    data.loanProvisioningCriteriaAndTemplate = {
      ...data.loanProvisioningCriteriaAndTemplate,
      definitions: [{ ...definitions[0], id: null }],
    };
    setup();
    expect(c.loaded).toBe(false);
  });
  it('searches directory and resets pagination', () => {
    setup('list');
    c.page = 3;
    c.query = 'local';
    c.filter();
    expect(c.visibleRows.length).toBe(1);
    expect(c.page).toBe(0);
  });
  it('paginates sorted copies of the directory', () => {
    setup('list');
    const rows = Array.from({ length: 21 }, (_, i) => ({
      ...record,
      criteriaId: i + 1,
      criteriaName: String(100 + i),
    }));
    c.acceptRows(rows);
    c.descending = true;
    c.page = 1;
    expect(c.visibleRows[0].criteriaName).toBe('110');
    expect(rows[0].criteriaName).toBe('100');
  });
  it('unsubscribes pending saves on destroy', () => {
    draft();
    send();
    c.ngOnDestroy();
    result.next({ resourceId: 7 });
    expect(router.navigate).not.toHaveBeenCalled();
  });
});

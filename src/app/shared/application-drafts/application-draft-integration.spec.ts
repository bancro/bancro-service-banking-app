import { FormControl, FormGroup } from '@angular/forms';
import { QueryList } from '@angular/core';
import { of, throwError } from 'rxjs';
import { CreateLoansAccountComponent } from 'app/loans/create-loans-account/create-loans-account.component';
import { CreateSavingsAccountComponent } from 'app/savings/create-savings-account/create-savings-account.component';

describe('Account application draft integration', () => {
  const saved = (): any => ({
    step: 2,
    state: {
      details: { productId: 4, submittedOnDate: new Date(2026, 11, 4), externalId: 'DRAFT' },
      terms: { principalAmount: 12345.67, currencyCode: 'USD' },
      charges: [{ id: 9, amount: 12.5 }],
      collateral: [],
      disbursements: [],
      datatables: {},
    },
  });
  function setup(loan: boolean) {
    const template = { clientId: 1115, productOptions: [{ id: 4 }] };
    const product: any = { currency: { code: 'NGN' }, datatables: [] };
    const service: any = {
      getLoansAccountTemplateResource: jasmine.createSpy().and.returnValue(of(product)),
      getSavingsAccountTemplate: jasmine.createSpy().and.returnValue(of(product)),
      createLoansAccount: jasmine.createSpy(),
      createSavingsAccount: jasmine.createSpy(),
    };
    const route: any = { data: of(loan ? { loansAccountTemplate: template } : { savingsAccountTemplate: template }) };
    const details = new FormGroup({
      productId: new FormControl(1),
      submittedOnDate: new FormControl(null),
      externalId: new FormControl('OLD'),
      staleField: new FormControl('OLD'),
    });
    const terms = new FormGroup({
      principalAmount: new FormControl(99),
      currencyCode: new FormControl({ value: 'NGN', disabled: true }),
    });
    const changeDetector: any = {
      detectChanges: () => terms.get('currencyCode').setValue('NGN', { emitEvent: false }),
    };
    const clientService: any = { getCollateralTemplate: () => of([]) };
    const component: any = loan
      ? new CreateLoansAccountComponent(route, {} as any, service, {} as any, clientService, changeDetector)
      : new CreateSavingsAccountComponent(route, {} as any, {} as any, service, {} as any, changeDetector);
    if (loan) {
      component.loansAccountDetailsStep = { loansAccountDetailsForm: details };
      component.loansAccountTermsStep = {
        loansAccountTermsForm: terms,
        collateralDataSource: [],
        disbursementDataSource: [],
      };
      component.loansAccountChargesStep = { chargesDataSource: [] };
      component.loanDatatables = new QueryList();
      component.loanDatatables.reset([]);
    } else {
      component.savingsAccountDetailsStep = { savingsAccountDetailsForm: details };
      component.savingsAccountTermsStep = { savingsAccountTermsForm: terms };
      component.savingsAccountChargesStep = { chargesDataSource: [] };
    }
    component.draftStepper = { selectedIndex: 0, steps: { length: 3 } };
    return { component, service, details, terms };
  }
  [true, false].forEach((loan) => {
    const name = loan ? 'loan' : 'savings';
    it(`${name}: returns a queued group application to its group after draft cleanup`, () => {
      const { component } = setup(loan);
      component[loan ? 'loansAccountTemplate' : 'savingsAccountTemplate'] = { group: { id: 42 }, groupId: 42 };
      const navigate = jasmine.createSpy();
      component.router = { navigate };
      let cleanupDone: () => void;
      component.draftPanel = {
        finishSubmission: (done: () => void) => {
          cleanupDone = done;
        },
      };
      const accountNavigation = jasmine.createSpy();
      component.finishDraftSubmission({ commandId: 567 }, accountNavigation);
      expect(navigate).not.toHaveBeenCalled();
      cleanupDone();
      expect(navigate).toHaveBeenCalledWith(['/groups', 42]);
      expect(accountNavigation).not.toHaveBeenCalled();
    });
    it(`${name}: restores exact amounts, dates, charges and last step without creating an account`, async () => {
      const { component, service, details, terms } = setup(loan);
      const productEvents = jasmine.createSpy();
      details.get('productId').valueChanges.subscribe(productEvents);
      await component.restoreDraft(saved());
      expect(details.get('submittedOnDate').value).toEqual(new Date(2026, 11, 4));
      expect(details.get('staleField').value).toBeNull();
      expect(terms.get('principalAmount').value).toBe(12345.67);
      expect(terms.get('currencyCode').value).toBe('NGN');
      expect(terms.get('currencyCode').disabled).toBe(true);
      expect(component.draftStepper.selectedIndex).toBe(2);
      expect(component.captureDraft().state.charges).toEqual([{ id: 9, amount: 12.5 }]);
      expect(productEvents).not.toHaveBeenCalled();
      expect(service.createLoansAccount).not.toHaveBeenCalled();
      expect(service.createSavingsAccount).not.toHaveBeenCalled();
    });
    it(`${name}: leaves entered information intact when the current template cannot be loaded`, async () => {
      const { component, service, details } = setup(loan);
      const method = loan ? service.getLoansAccountTemplateResource : service.getSavingsAccountTemplate;
      method.and.returnValue(throwError({ status: 403 }));
      let failed = false;
      try {
        await component.restoreDraft(saved());
      } catch (_) {
        failed = true;
      }
      expect(failed).toBe(true);
      expect(details.get('externalId').value).toBe('OLD');
      expect(component.draftStepper.selectedIndex).toBe(0);
    });
    it(`${name}: allows an incomplete draft without a product and removes stale form values`, async () => {
      const { component, details, terms } = setup(loan);
      const draft = saved();
      draft.state.details.productId = null;
      draft.state.terms = {} as any;
      await component.restoreDraft(draft);
      expect(details.get('productId').value).toBeNull();
      expect(terms.get('principalAmount').value).toBeNull();
    });
  });
  it('does not lose current entries when saved custom fields are no longer available', async () => {
    const { component, details } = setup(true);
    const draft = saved();
    draft.state.datatables = { RemovedTable: { field: 'kept' } };
    let failed = false;
    try {
      await component.restoreDraft(draft);
    } catch (_) {
      failed = true;
    }
    expect(failed).toBe(true);
    expect(details.get('externalId').value).toBe('OLD');
  });
});

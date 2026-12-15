import { HasPermissionDirective } from 'app/directives/has-permission/has-permission.directive';
import { ViewAdvancePaymenyAllocationComponent } from './loan-products/view-loan-product/shared/view-advance-paymeny-allocation/view-advance-paymeny-allocation.component';
import { LoanProductPaymentStrategyStepComponent } from './loan-products/loan-product-stepper/loan-product-payment-strategy-step/loan-product-payment-strategy-step.component';
import { fakeAsync, tick } from '@angular/core/testing';
import { NEVER, of, Subject, throwError } from 'rxjs';
import { submitProduct } from './product-save';
import { DatePipe } from '@angular/common';
import { UntypedFormBuilder } from '@angular/forms';
import { Dates } from 'app/core/utils/dates';
import { ShareProductMarketPriceStepComponent } from './share-products/share-product-stepper/share-product-market-price-step/share-product-market-price-step.component';
import { FixedDepositProductInterestRateChartStepComponent } from './fixed-deposit-products/fixed-deposit-product-stepper/fixed-deposit-product-interest-rate-chart-step/fixed-deposit-product-interest-rate-chart-step.component';
import { RecurringDepositProductInterestRateChartStepComponent } from './recurring-deposit-products/recurring-deposit-product-stepper/recurring-deposit-product-interest-rate-chart-step/recurring-deposit-product-interest-rate-chart-step.component';
import { CreateLoanProductComponent } from './loan-products/create-loan-product/create-loan-product.component';
import { EditLoanProductComponent } from './loan-products/edit-loan-product/edit-loan-product.component';
import { CreateSavingProductComponent } from './saving-products/create-saving-product/create-saving-product.component';
import { EditSavingProductComponent } from './saving-products/edit-saving-product/edit-saving-product.component';
import { CreateShareProductComponent } from './share-products/create-share-product/create-share-product.component';
import { EditShareProductComponent } from './share-products/edit-share-product/edit-share-product.component';
import { CreateFixedDepositProductComponent } from './fixed-deposit-products/create-fixed-deposit-product/create-fixed-deposit-product.component';
import { EditFixedDepositProductComponent } from './fixed-deposit-products/edit-fixed-deposit-product/edit-fixed-deposit-product.component';
import { CreateRecurringDepositProductComponent } from './recurring-deposit-products/create-recurring-deposit-product/create-recurring-deposit-product.component';
import { EditRecurringDepositProductComponent } from './recurring-deposit-products/edit-recurring-deposit-product/edit-recurring-deposit-product.component';

describe('Saved loan allocation labels', () => {
  it('renders stored rules without template metadata and preserves unknown rule information', () => {
    const component = new ViewAdvancePaymenyAllocationComponent();
    expect(component.transactionTypeValue('REPAYMENT')).toBe('Repayment');
    expect(component.allocationRuleValue('PAST_DUE_PRINCIPAL')).toBe('Past due principal');
    expect(component.futureInstallmentRuleValue('NEXT_INSTALLMENT')).toBe('Next installment');
    expect(component.allocationRuleValue('NEW_SERVER_RULE')).toBe('New server rule');
    expect(component.transactionTypeValue(null)).toBe('—');
  });

  it('uses template labels when provided, even with incomplete option arrays', () => {
    const component = new ViewAdvancePaymenyAllocationComponent();
    component.advancePaymentAllocationData = {
      transactionTypes: [{ id: 1, code: 'DEFAULT', value: 'Default transaction' }],
    } as any;
    expect(component.transactionTypeValue('DEFAULT')).toBe('Default transaction');
    expect(component.allocationRuleValue('DUE_FEE')).toBe('Due fee');
  });
});

describe('Product save lifecycle', () => {
  let state: { saving: boolean; saveError: string };
  beforeEach(() => (state = { saving: false, saveError: '' }));

  it('blocks invalid forms and duplicate submissions, then permits a subsequent save', () => {
    const result = new Subject<any>();
    const request = jasmine.createSpy('request').and.returnValue(result);
    const saved = jasmine.createSpy('saved');
    submitProduct(state, false, request, saved);
    expect(request).not.toHaveBeenCalled();
    expect(state.saveError).toContain('required');
    submitProduct(state, true, request, saved);
    submitProduct(state, true, request, saved);
    expect(request).toHaveBeenCalledTimes(1);
    expect(state.saving).toBe(true);
    result.next({ resourceId: 7 });
    result.complete();
    expect(saved).toHaveBeenCalledWith({ resourceId: 7 });
    expect(state.saving).toBe(false);
    submitProduct(state, true, () => of({ resourceId: 8 }), saved);
    expect(saved).toHaveBeenCalledTimes(2);
  });

  it('shows field validation messages and clears the busy state after an API failure', () => {
    const saved = jasmine.createSpy('saved');
    submitProduct(
      state,
      true,
      () =>
        throwError({
          status: 400,
          error: {
            defaultUserMessage: 'Validation failed',
            errors: [
              { defaultUserMessage: 'Short name already exists.' },
              { defaultUserMessage: 'Minimum must not exceed maximum.' },
            ],
          },
        }),
      saved,
    );
    expect(state.saveError).toContain('Short name already exists.');
    expect(state.saveError).toContain('Minimum must not exceed maximum.');
    expect(saved).not.toHaveBeenCalled();
    expect(state.saving).toBe(false);
  });

  it('does not leave the wizard locked when payload preparation fails', () => {
    submitProduct(
      state,
      true,
      () => {
        throw new Error('Invalid draft date');
      },
      () => fail('Must not navigate'),
    );
    expect(state.saving).toBe(false);
    expect(state.saveError).toContain('entries are preserved');
  });

  it('releases a stalled request and asks the user to check for a saved product before retrying', fakeAsync(() => {
    submitProduct(
      state,
      true,
      () => NEVER,
      () => fail('Must not navigate'),
    );
    tick(60000);
    expect(state.saving).toBe(false);
    expect(state.saveError).toContain('Check the product list');
  }));
});

describe('Share market price editing', () => {
  let component: ShareProductMarketPriceStepComponent;
  let dialog: any;
  beforeEach(() => {
    dialog = { open: jasmine.createSpy('open').and.returnValue({ afterClosed: () => of(undefined) }) };
    component = new ShareProductMarketPriceStepComponent(
      new UntypedFormBuilder(),
      dialog,
      new Dates(new DatePipe('en')),
      { dateFormat: 'dd MMMM yyyy', language: { code: 'en' } } as any,
    );
    component.shareProductsTemplate = { marketPrice: [{ fromDate: [2026, 12, 5], shareValue: 12 }] };
    component.ngOnInit();
  });

  it('opens a saved API date as a datepicker value and leaves the original row intact on cancel', () => {
    component.editMarketPricePeriod(0);
    const fields = dialog.open.calls.mostRecent().args[1].data.formfields;
    expect(fields[0].value instanceof Date).toBe(true);
    expect(fields[0].value.getFullYear()).toBe(2026);
    expect(fields[0].value.getMonth()).toBe(11);
    expect(fields[0].value.getDate()).toBe(5);
    expect(component.marketPricePeriods.value[0].fromDate).toEqual([2026, 12, 5]);
    expect(component.shareProductMarketPriceForm.pristine).toBe(true);
  });

  it('serializes both saved API dates and newly edited dates without mutating the draft', () => {
    expect(component.shareProductMarketPrice.marketPricePeriods[0].fromDate).toBe('05 December 2026');
    component.marketPricePeriods.at(0).patchValue({ fromDate: new Date(2026, 11, 6), shareValue: 13 });
    expect(component.shareProductMarketPrice.marketPricePeriods[0].fromDate).toBe('06 December 2026');
    expect(component.marketPricePeriods.value[0].fromDate instanceof Date).toBe(true);
  });

  it('safely cancels add and delete dialogs without changing the price rows', () => {
    component.addMarketPricePeriod();
    component.deleteMarketPricePeriod(0);
    expect(component.marketPricePeriods.length).toBe(1);
    expect(component.shareProductMarketPriceForm.pristine).toBe(true);
  });
});

describe('Deposit chart popup cancellation', () => {
  [FixedDepositProductInterestRateChartStepComponent, RecurringDepositProductInterestRateChartStepComponent].forEach(
    (type) => {
      it(`${type.name} cancels add, edit and remove without changing the chart`, fakeAsync(() => {
        const component: any = Object.create(type.prototype);
        component.formBuilder = new UntypedFormBuilder();
        component.dialog = { open: () => ({ afterClosed: () => of(undefined) }) };
        component.getData = () => ({});
        component.entityTypeData = [{ id: 1 }];
        const rows = component.formBuilder.array([component.formBuilder.group({ annualInterestRate: 5 })]);
        component.addChartSlab(rows);
        component.editChartSlab(rows, 0);
        component.addIncentive(rows);
        component.editIncentive(rows, 0);
        component.delete(rows, 0);
        tick();
        expect(rows.length).toBe(1);
        expect(rows.value[0].annualInterestRate).toBe(5);
        expect(rows.pristine).toBe(true);
      }));
    },
  );
});

describe('Deposit edit draft preservation', () => {
  const cases: any[] = [
    [FixedDepositProductInterestRateChartStepComponent, EditFixedDepositProductComponent, 'fixedDepositProduct'],
    [
      RecurringDepositProductInterestRateChartStepComponent,
      EditRecurringDepositProductComponent,
      'recurringDepositProduct',
    ],
  ];
  cases.forEach(([chartType, editType, stem]) => {
    it(`${stem} restores chart descriptions and dates, and builds repeatable payloads without changing date controls`, () => {
      const component: any = Object.create(chartType.prototype);
      const fb = new UntypedFormBuilder();
      component.dateUtils = new Dates(new DatePipe('en'));
      component.settingsService = { language: { code: 'en' }, dateFormat: 'dd MMMM yyyy' };
      component.chartDetailData = [
        { name: 'Test chart', description: 'Saved chart description', fromDate: [2026, 12, 5], endDate: [2027, 1, 5] },
      ];
      component.chartsDetail = [];
      component.getChartSlabsData = (): any[] => [];
      const form = fb.group({ charts: fb.array([fb.group({ name: '', description: '', fromDate: '', endDate: '' })]) });
      component[stem + 'InterestRateChartForm'] = form;
      component.getChartsDetailsData();
      expect(form.value.charts[0].description).toBe('Saved chart description');
      expect(form.value.charts[0].fromDate instanceof Date).toBe(true);
      const first = component[stem + 'InterestRateChart'];
      const second = component[stem + 'InterestRateChart'];
      expect(first.charts[0].fromDate).toBe('05 December 2026');
      expect(second).toEqual(first);
      expect(form.value.charts[0].fromDate instanceof Date).toBe(true);
      expect(form.value.charts[0].endDate instanceof Date).toBe(true);
    });

    it(`${stem} enables review only for a valid changed section, including charges-only edits`, () => {
      const component: any = Object.create(editType.prototype);
      const forms = ['Details', 'Currency', 'Terms', 'Settings', 'InterestRateChart', 'Accounting'].map((section) => {
        const form = new UntypedFormBuilder().group({ value: 'unchanged' });
        Object.defineProperty(component, stem + section + 'Form', { get: () => form });
        return form;
      });
      component[stem + 'ChargesStep'] = { pristine: true };
      const ready = () => component[stem + 'FormValidAndNotPrinstine'];
      expect(ready()).toBe(false);
      forms.forEach((form) => form.markAsDirty());
      expect(ready()).toBe(true);
      forms[0].setErrors({ invalid: true });
      expect(ready()).toBe(false);
      forms[0].setErrors(null);
      forms.forEach((form) => form.markAsPristine());
      component[stem + 'ChargesStep'].pristine = false;
      expect(ready()).toBe(true);
    });
  });
});

describe('Product permission and allocation controls', () => {
  it('hides all product save actions for read-only permission sets and shows only explicitly granted actions', () => {
    for (const product of [
      'LOANPRODUCT',
      'SAVINGSPRODUCT',
      'SHAREPRODUCT',
      'FIXEDDEPOSITPRODUCT',
      'RECURRINGDEPOSITPRODUCT',
    ]) {
      for (const action of ['CREATE_', 'UPDATE_']) {
        const permission = action + product;
        const container: any = { clear: jasmine.createSpy('clear'), createEmbeddedView: jasmine.createSpy('render') };
        const denied = new HasPermissionDirective({} as any, container, {
          getCredentials: () => ({ permissions: ['ALL_FUNCTIONS_READ', 'CREATE_TELLERTRANSACTION'] }),
        } as any);
        denied.mifosxHasPermission = permission;
        expect(container.createEmbeddedView).not.toHaveBeenCalled();
        const allowed = new HasPermissionDirective({} as any, container, {
          getCredentials: () => ({ permissions: [permission] }),
        } as any);
        allowed.mifosxHasPermission = permission;
        expect(container.createEmbeddedView).toHaveBeenCalledTimes(1);
      }
    }
  });

  [CreateLoanProductComponent, EditLoanProductComponent].forEach((type) => {
    it(`${type.name} includes the default allocation before any rule is changed`, () => {
      const component: any = Object.create(type.prototype);
      const rules = [{ transactionType: 'DEFAULT', futureInstallmentAllocationRule: 'NEXT_INSTALLMENT' }];
      component.advancedPaymentStrategy = {
        buildAdvancedPaymentAllocationList: () => ['default'],
        buildPaymentAllocations: () => rules,
      };
      component.buildAdvancedPaymentAllocation();
      expect(component.paymentAllocation).toEqual(rules);
      component.advancePaymentStrategy('advanced-payment-allocation-strategy');
      expect(component.isAdvancedPaymentStrategy).toBe(true);
      component.advancePaymentStrategy('standard');
      expect(component.isAdvancedPaymentStrategy).toBe(false);
    });
  });

  it('requires a transaction type and safely cancels adding an allocation rule', () => {
    const dialog: any = { open: jasmine.createSpy('open').and.returnValue({ afterClosed: () => of(undefined) }) };
    const strategy: any = { isDefault: (value: any) => value.code === 'DEFAULT' };
    const component = new LoanProductPaymentStrategyStepComponent(dialog, strategy);
    component.advancedPaymentAllocations = [{ transaction: { code: 'DEFAULT' } }] as any;
    component.advancedPaymentAllocationTransactionTypes = [{ code: 'DEFAULT' }, { code: 'REPAYMENT' }] as any;
    component.addTransaction();
    const field = dialog.open.calls.mostRecent().args[1].data.formfields[0];
    expect(field.required).toBe(true);
    expect(field.options.data.map((item: any) => item.code)).toEqual(['REPAYMENT']);
    expect(component.advancedPaymentAllocations.length).toBe(1);
  });
});

describe('Product wizard submissions', () => {
  const cases = [
    [CreateLoanProductComponent, 'loanProduct', 'createLoanProduct', 'loanProductFormValid', ''],
    [
      EditLoanProductComponent,
      'loanProduct',
      'updateLoanProduct',
      'loanProductFormValidAndNotPristine',
      'loanProductAndTemplate',
    ],
    [CreateSavingProductComponent, 'savingProduct', 'createSavingProduct', 'savingProductFormValid', ''],
    [
      EditSavingProductComponent,
      'savingProduct',
      'updateSavingProduct',
      'savingProductFormValidAndNotPristine',
      'savingProductAndTemplate',
    ],
    [CreateShareProductComponent, 'shareProduct', 'createShareProduct', 'shareProductFormValid', ''],
    [
      EditShareProductComponent,
      'shareProduct',
      'updateShareProduct',
      'shareProductFormValidAndNotPristine',
      'shareProductAndTemplate',
    ],
    [
      CreateFixedDepositProductComponent,
      'fixedDepositProduct',
      'createFixedDepositProduct',
      'fixedDepositProductFormValid',
      '',
    ],
    [
      EditFixedDepositProductComponent,
      'fixedDepositProduct',
      'updateFixedDepositProduct',
      'fixedDepositProductFormValidAndNotPrinstine',
      'fixedDepositProductsTemplate',
    ],
    [
      CreateRecurringDepositProductComponent,
      'recurringDepositProduct',
      'createRecurringDepositProduct',
      'recurringDepositProductFormValid',
      '',
    ],
    [
      EditRecurringDepositProductComponent,
      'recurringDepositProduct',
      'updateRecurringDepositProduct',
      'recurringDepositProductFormValidAndNotPrinstine',
      'recurringDepositProductsTemplate',
    ],
  ];
  cases.forEach(([type, product, method, valid, template]: any[]) => {
    it(`${method} preserves the draft on rejection, prevents duplicates and navigates after a successful retry`, () => {
      // Exercise the actual submission with the child-step aggregate, without rendering the unrelated fields.
      const component: any = Object.create(type.prototype);
      const draft = {
        name: 'UI Review',
        description: '',
        charges: [{ id: 2, name: 'Fee' }],
        chargesSelected: [{ id: 3 }],
        advancedAccountingRules: true,
      };
      Object.defineProperty(component, product, { get: () => draft });
      Object.defineProperty(component, valid, { get: () => true });
      component.saving = false;
      component.saveError = '';
      component.settingsService = { language: { code: 'en' } };
      component.loanProducts = { buildPayload: (value: any) => ({ ...value }) };
      component.route = {};
      component.router = { navigate: jasmine.createSpy('navigate') };
      if (template) {
        component[template] = { id: 42 };
      }
      let result = new Subject<any>();
      const endpoint = jasmine.createSpy(method).and.callFake(() => result);
      component.productsService = { [method]: endpoint };
      component.submit();
      component.submit();
      expect(endpoint).toHaveBeenCalledTimes(1);
      expect(component.saving).toBe(true);
      const args = endpoint.calls.mostRecent().args;
      if (template) {
        expect(args[0]).toBe(42);
      }
      expect(args[args.length - 1].name).toBe('UI Review');
      result.error({ status: 400, error: { errors: [{ defaultUserMessage: 'Duplicate short name' }] } });
      expect(component.saveError).toContain('Products / Save product');
      expect(component.saveError).toContain('Duplicate short name');
      expect(component.router.navigate).not.toHaveBeenCalled();
      expect(draft.charges[0].name).toBe('Fee');
      expect(draft.advancedAccountingRules).toBe(true);
      result = new Subject<any>();
      component.submit();
      result.next({ resourceId: 42 });
      result.complete();
      expect(endpoint).toHaveBeenCalledTimes(2);
      expect(component.router.navigate).toHaveBeenCalledTimes(1);
      expect(component.saving).toBe(false);
      expect(component.saveError).toBe('');
    });
  });
});

import { UntypedFormControl } from '@angular/forms';
import { Router, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { productRegressionData } from './product-regression-data';
export function productRegressionRoute(router: Router) {
  const range = { id: 1, classification: 'Synthetic range', minimumAgeDays: 1, maximumAgeDays: 30 };
  const tax: any = { id: 1, name: 'Synthetic tax', percentage: 10, startDate: [2026, 1, 1], taxComponentHistories: [] };
  const data: any = {
    configurations: { globalConfiguration: [] },
    productsMixTemplate: {
      productOptions: [{ id: 1, name: 'Synthetic loan' }],
      allowedProducts: [],
      restrictedProducts: [],
    },
    productMix: { productId: 1, productName: 'Synthetic loan', allowedProducts: [], restrictedProducts: [] },
    taxComponents: [tax],
    taxComponent: tax,
    taxComponentTemplate: { glAccountTypeOptions: [], glAccountOptions: {} },
    taxGroup: { id: 1, name: 'Synthetic tax group', taxComponents: [tax], taxAssociations: [] },
    delinquencyRanges: [range],
    delinquencyRange: range,
    delinquencyBucket: { id: 1, name: 'Synthetic bucket', ranges: [range] },
    floatingRate: { id: 1, name: 'Synthetic rate', isActive: true, isBaseLendingRate: true, ratePeriods: [] },
    collateral: {
      id: 1,
      name: 'Synthetic collateral',
      quality: 'Good',
      unitType: 'Unit',
      basePrice: 1000,
      pctToBase: 80,
      currency: { code: 'NGN', name: 'Nigerian Naira', decimalPlaces: 2 },
    },
    collateralTemplate: [{ code: 'NGN', name: 'Nigerian Naira' }],
    dividendData: { pageItems: [], totalFilteredRecords: 0 },
  };
  for (const prefix of Object.keys(productRegressionData)) {
    const value = JSON.parse(JSON.stringify(productRegressionData[prefix]));
    data[prefix + 'ProductsTemplate'] = value.template;
    data[prefix + 'ProductAndTemplate'] = value.detail;
    data[prefix + 'Product'] = value.detail;
    data[prefix + 'Products'] = [value.detail];
  }
  const parent = {
    ...router.routerState.root,
    data: of(data),
    snapshot: {
      ...router.routerState.root.snapshot,
      params: {
        productId: '1',
        loanProductId: '1',
        savingProductId: '1',
        fixedDepositProductId: '1',
        recurringDepositProductId: '1',
        shareProductId: '1',
      },
      paramMap: convertToParamMap({ id: '1' }),
    },
  };
  return { ...parent, parent: { ...parent, parent } };
}
export function initializeProductInputs(component: any, prefix: string) {
  const value = JSON.parse(JSON.stringify(productRegressionData[prefix]));
  component[prefix + 'ProductsTemplate'] = value.template;
  component.accountingRuleData = ['None', 'Cash', 'Accrual (periodic)', 'Accrual (upfront)'];
  component.currencyCode = new UntypedFormControl('NGN');
  component.multiDisburseLoan = new UntypedFormControl(false);
  component.isLinkedToFloatingInterestRates = new UntypedFormControl(false);
  component.isDormancyTrackingActive = new UntypedFormControl(false);
  component.chartSlabsDisplayedColumns = [
    'description',
    'periodType',
    'fromPeriod',
    'toPeriod',
    'amountRangeFrom',
    'amountRangeTo',
    'annualInterestRate',
  ];
  component[prefix + 'Product'] = {
    ...value.detail,
    currencyCode: 'NGN',
    digitsAfterDecimal: 2,
    accountingRule: 1,
    charges: [],
    charts: [],
    advancedAccountingRules: false,
  };
  component.toEdit = false;
  component.taskPermission = 'CREATE_LOANPRODUCT';
  component[prefix + 'Product'].marketPricePeriods = [];
  component[prefix + 'Product'].chargesSelected = [];
}

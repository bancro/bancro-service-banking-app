import { nativeProductTemplates } from './native-product-templates';

/** An independent copy of the native API defaults, populated as an example edited product. */
export function productTemplate(name: string): any {
  const template = JSON.parse(JSON.stringify(nativeProductTemplates[name]));
  const currency = template.currencyOptions[0];
  template.currency = { ...currency, decimalPlaces: currency.decimalPlaces ?? 2, inMultiplesOf: 1 };
  template.id = 7;
  template.name = 'Sample product';
  template.shortName = 'QA';
  template.description = 'Synthetic product test fixture';
  return template;
}

/** Example draft in the flat form contract used by the review step. */
export function productDraft(template: any): any {
  const draft: any = { ...template };
  Object.keys(draft).forEach((key) => {
    if (draft[key] && !Array.isArray(draft[key]) && typeof draft[key] === 'object' && draft[key].id != null) {
      draft[key] = draft[key].id;
    }
  });
  return {
    ...draft,
    name: 'Sample product',
    currencyCode: template.currency.code,
    digitsAfterDecimal: template.currency.decimalPlaces,
    inMultiplesOf: 1,
    accountingRule: 1,
    charges: [],
    chargesSelected: [],
    charts: [],
    marketPricePeriods: [],
    allowAttributeOverrides: {},
    paymentChannelToFundSourceMappings: [],
    feeToIncomeAccountMappings: [],
    penaltyToIncomeAccountMappings: [],
  };
}

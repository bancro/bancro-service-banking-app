import { FormControl, FormGroup } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { CreateFixedDepositAccountComponent } from 'app/deposits/fixed-deposits/create-fixed-deposit-account/create-fixed-deposit-account.component';
import { CreateRecurringDepositsAccountComponent } from 'app/deposits/recurring-deposits/create-recurring-deposits-account/create-recurring-deposits-account.component';
import { CreateSharesAccountComponent } from 'app/shares/create-shares-account/create-shares-account.component';

describe('Investment application draft restoration', () => {
  const configs = [
    {
      cls: CreateFixedDepositAccountComponent,
      prefix: 'fixedDepositAccount',
      plural: 'fixedDepositsAccount',
      details: 'fixedDepositsAccountDetailsStep',
      method: 'getFixedDepositsAccountTemplate',
      workflow: 'fixed-deposit',
    },
    {
      cls: CreateRecurringDepositsAccountComponent,
      prefix: 'recurringDepositAccount',
      plural: 'recurringDepositsAccount',
      details: 'recurringDepositsAccountDetailsStep',
      method: 'getRecurringDepositsAccountTemplate',
      workflow: 'recurring-deposit',
    },
    {
      cls: CreateSharesAccountComponent,
      prefix: 'sharesAccount',
      plural: 'sharesAccount',
      details: 'sharesAccountDetailsStep',
      method: 'getSharesAccountTemplate',
      workflow: 'shares',
    },
  ];
  configs.forEach((config) => {
    function setup() {
      const product = { currency: { code: 'NGN' }, clientSavingsAccounts: [{ id: 84 }] };
      const service: any = { [config.method]: jasmine.createSpy().and.returnValue(of(product)) };
      const route: any = { data: of({ [config.plural + 'Template']: { clientId: 1115 } }) };
      const currency = new FormGroup({ currencyCode: new FormControl({ value: 'NGN', disabled: true }) });
      const detector: any = { detectChanges: () => currency.get('currencyCode').setValue('NGN', { emitEvent: false }) };
      const args = [route, {}, {}, service, {}];
      if (config.workflow === 'fixed-deposit') {
        args.push({});
      }
      args.push(detector);
      const component: any = new (config.cls as any)(...args);
      const details = new FormGroup({
        productId: new FormControl(4),
        submittedOnDate: new FormControl('2026-12-04'),
        stale: new FormControl('CLEAR ME'),
      });
      const terms = new FormGroup({ depositAmount: new FormControl(1), savingsAccountId: new FormControl(84) });
      component[config.details] = {
        [config.prefix + 'DetailsForm']: details,
        productData: [{ id: 4 }],
        draftFundingAccounts: () => Promise.resolve([]),
        restoreDraftProduct: jasmine.createSpy(),
      };
      component[config.prefix + 'TermsStep'] = { [config.prefix + 'TermsForm']: terms };
      component[config.prefix + 'CurrencyStep'] = { [config.prefix + 'CurrencyForm']: currency };
      component[config.prefix + 'SettingsStep'] = {
        [config.prefix + 'SettingsForm']: new FormGroup({ transferInterestToSavings: new FormControl(false) }),
      };
      component.fixedDepositAccountInterestRateChartStep = {
        customInterestRate: new FormGroup({ rate: new FormControl(null) }),
      };
      component[config.prefix + 'ChargesStep'] = { chargesDataSource: [] };
      component.draftStepper = { selectedIndex: 0, steps: { length: 7 } };
      const saved: any = {
        step: 3,
        state: {
          details: { productId: 4, submittedOnDate: '2026-12-03' },
          terms: {
            values: { depositAmount: 12345.67, savingsAccountId: 84 },
            currency: { currencyCode: 'USD' },
            settings: { transferInterestToSavings: true },
            customRate: { rate: 7.5 },
          },
          charges: [{ id: 8, amount: 4.5 }],
          collateral: [],
          disbursements: [],
          datatables: {},
        },
      };
      return { component, service, details, terms, currency, saved };
    }
    it(
      config.workflow + ': restores amounts, settings, charges and step while retaining current product currency',
      async () => {
        const { component, details, terms, currency, saved } = setup();
        const productChanges = jasmine.createSpy();
        details.get('productId').valueChanges.subscribe(productChanges);
        await component.restoreDraft(saved);
        expect(terms.get('depositAmount').value).toBe(12345.67);
        expect(details.get('submittedOnDate').value).toBe('2026-12-03');
        expect(details.get('stale').value).toBeNull();
        expect(currency.get('currencyCode').value).toBe('NGN');
        expect(component.draftStepper.selectedIndex).toBe(3);
        expect(component.captureDraft().state.charges).toEqual(saved.state.charges);
        expect(productChanges).not.toHaveBeenCalled();
        expect(component.draftScope.workflow).toBe(config.workflow);
        if (config.workflow === 'fixed-deposit') {
          expect(component.captureDraft().state.terms.customRate.rate).toBe(7.5);
        }
        if (config.workflow !== 'shares') {
          expect(component.captureDraft().state.terms.settings.transferInterestToSavings).toBe(true);
        }
      },
    );
    it(config.workflow + ': failed current-product lookup leaves entered values intact', async () => {
      const { component, service, details, saved } = setup();
      service[config.method].and.returnValue(throwError({ status: 403 }));
      let rejected = false;
      try {
        await component.restoreDraft(saved);
      } catch (_) {
        rejected = true;
      }
      expect(rejected).toBe(true);
      expect(details.get('stale').value).toBe('CLEAR ME');
      expect(component.draftStepper.selectedIndex).toBe(0);
    });
    it(config.workflow + ': an unavailable saved product is rejected before modifying the form', async () => {
      const { component, details, saved } = setup();
      saved.state.details.productId = 999;
      let rejected = false;
      try {
        await component.restoreDraft(saved);
      } catch (_) {
        rejected = true;
      }
      expect(rejected).toBe(true);
      expect(details.get('stale').value).toBe('CLEAR ME');
    });
  });
});

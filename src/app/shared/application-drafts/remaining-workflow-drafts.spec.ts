import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { of, Subject, throwError } from 'rxjs';
import { captureProductDraft, restoreProductDraft } from './product-draft-forms';
import { draftState } from 'app/clients/create-client/onboarding-drafts.service';
import { ApplicationDraftsComponent } from './application-drafts.component';
import { submitProduct } from 'app/products/product-save';
import { CreateGsimAccountComponent } from 'app/savings/gsim-account/create-gsim-account/create-gsim-account.component';
import { CreateGlimAccountComponent } from 'app/loans/glim-account/create-glim-account/create-glim-account.component';
import { FixedDepositProductInterestRateChartStepComponent } from 'app/products/fixed-deposit-products/fixed-deposit-product-stepper/fixed-deposit-product-interest-rate-chart-step/fixed-deposit-product-interest-rate-chart-step.component';

describe('Remaining workflow draft completion', () => {
  it('round trips partial product values and calendar dates without invoking payload getters', () => {
    const date = new Date(2026, 11, 4);
    const step: any = {
      detailsForm: new FormGroup({ name: new FormControl('', Validators.required), date: new FormControl(date) }),
      chargesDataSource: [{ id: 4 }],
    };
    const saved = draftState(draftState(captureProductDraft([step], {}, 2)), true);
    step.detailsForm.patchValue({ name: 'other', date: null });
    step.chargesDataSource = [];
    restoreProductDraft([step], {}, saved.state);
    expect(step.detailsForm.value.name).toBe('');
    expect(step.detailsForm.invalid).toBe(true);
    expect(step.detailsForm.value.date).toEqual(date);
    expect(step.chargesDataSource[0].id).toBe(4);
  });
  it('restores nested rate charts, slabs and incentives with required validators', () => {
    const step = new FixedDepositProductInterestRateChartStepComponent(
      new FormBuilder(),
      {} as any,
      {} as any,
      {} as any,
    );
    step.periodTypeData = [{ id: 0, value: 'Days' }];
    const state: any = {
      details: {
        sections: [
          {
            forms: {
              fixedDepositProductInterestRateChartForm: {
                charts: [
                  {
                    name: 'Saved chart',
                    fromDate: new Date(2026, 11, 4),
                    isPrimaryGroupingByAmount: false,
                    chartSlabs: [
                      {
                        periodType: 0,
                        fromPeriod: 1,
                        toPeriod: 30,
                        annualInterestRate: 12,
                        description: 'Test',
                        incentives: [
                          {
                            amount: 1,
                            entityType: 1,
                            attributeName: 1,
                            attributeValue: 2,
                            conditionType: 1,
                            incentiveType: 1,
                          },
                        ],
                      },
                    ],
                  },
                ],
              },
            },
            charges: [],
          },
        ],
      },
      terms: {},
    };
    restoreProductDraft([step], {}, state);
    expect(step.charts.length).toBe(1);
    const slab = (step.charts.at(0).get('chartSlabs') as FormArray).at(0);
    expect(slab.get('incentives').value[0].amount).toBe(1);
    slab.get('annualInterestRate').setValue(null);
    expect(step.fixedDepositProductInterestRateChartForm.invalid).toBe(true);
  });
  it('restores repeatable GL mappings after conditional controls and rejects obsolete options', () => {
    const form: FormGroup<any> = new FormGroup({ advanced: new FormControl(false) });
    form.get('advanced').valueChanges.subscribe((value) => {
      if (value) {
        form.addControl('paymentChannelToFundSourceMappings', new FormArray([]));
      }
    });
    const step: any = {
      accountingForm: form,
      getPaymentFundSourceFormfields: () => [
        { controlName: 'paymentTypeId', required: true, options: { value: 'id', data: [{ id: 1 }] } },
        { controlName: 'fundSourceAccountId', required: true, options: { value: 'id', data: [{ id: 8 }] } },
      ],
    };
    restoreProductDraft(
      [step],
      {},
      {
        details: {
          sections: [
            {
              forms: {
                accountingForm: {
                  advanced: true,
                  paymentChannelToFundSourceMappings: [{ paymentTypeId: 1, fundSourceAccountId: 99 }],
                },
              },
              charges: [],
            },
          ],
        },
        terms: {},
      },
    );
    expect(form.get('paymentChannelToFundSourceMappings').value.length).toBe(1);
    expect(form.invalid).toBe(true);
  });
  it('does not overwrite current disabled product controls', () => {
    const step: any = { form: new FormGroup({ currency: new FormControl({ value: 'NGN', disabled: true }) }) };
    restoreProductDraft(
      [step],
      {},
      { details: { sections: [{ forms: { form: { currency: 'USD' } }, charges: [] }] }, terms: {} },
    );
    expect(step.form.get('currency').value).toBe('NGN');
  });
  it('cleans a submitted product draft once, and retrying cleanup never reposts', async () => {
    const cleanup = new Subject<any>();
    const service: any = { discard: jasmine.createSpy().and.returnValue(cleanup) };
    const panel = new ApplicationDraftsComponent(service);
    panel.id = 'draft';
    panel.revision = 3;
    panel.scope = { workflow: 'savings', context: 'product-new', entityId: 1 };
    const state: any = { saving: false, saveError: '', draftPanel: panel };
    const request = jasmine.createSpy().and.returnValue(of({ resourceId: 9 }));
    const done = jasmine.createSpy();
    submitProduct(state, true, request, done);
    submitProduct(state, true, request, done);
    expect(request).toHaveBeenCalledTimes(1);
    expect(done).not.toHaveBeenCalled();
    cleanup.error({ status: 503 });
    await Promise.resolve();
    await Promise.resolve();
    service.discard.and.returnValue(of({ deleted: true }));
    await panel.retrySubmittedCleanup();
    expect(done).toHaveBeenCalledWith({ resourceId: 9 });
    expect(request).toHaveBeenCalledTimes(1);
  });
  for (const kind of ['gsim', 'glim']) {
    function setup() {
      const prototype = kind === 'gsim' ? CreateGsimAccountComponent.prototype : CreateGlimAccountComponent.prototype;
      const component: any = Object.create(prototype);
      const prefix = kind === 'gsim' ? 'savings' : 'loans';
      const members = [
        { id: 1, selected: true, principal: 100 },
        { id: 2, selected: true, principal: 200 },
      ];
      component[prefix + 'AccountTemplate'] = { groupId: 12, group: { id: 12 } };
      component[prefix + 'AccountDetailsStep'] = {
        [prefix + 'AccountDetailsForm']: new FormGroup({ name: new FormControl('test') }),
        [prefix + 'AccountDetails']: {},
      };
      component[prefix + 'AccountTermsStep'] = {
        [prefix + 'AccountTermsForm']: new FormGroup({}),
        [prefix + 'AccountTerms']: {},
      };
      component[prefix + 'AccountChargesStep'] = {
        selectedClientMembers: { selectedMembers: members },
        [prefix + 'AccountCharges']: { charges: [] },
      };
      component.settingsService = { language: { code: 'en' }, dateFormat: 'dd MMMM yyyy' };
      component.dateUtils = { formatDate: () => '04 December 2026' };
      component.groupsService = { getGroupData: () => of({ activeClientMembers: members }) };
      component.router = { navigate: jasmine.createSpy() };
      const response = new Subject<any>();
      const endpoint = jasmine.createSpy().and.returnValue(response);
      component[kind === 'gsim' ? 'savingsService' : 'loansService'] = {
        [kind === 'gsim' ? 'createGsimAcccount' : 'createGlimAccount']: endpoint,
      };
      component.draftPanel = { finishSubmission: jasmine.createSpy().and.callFake(async (next: any) => next()) };
      return { component, response, endpoint, members };
    }
    it(kind + ' includes every selected member under one parent application', () => {
      const { component, members } = setup();
      if (kind === 'glim') {
        (members[0] as any).principal = '100';
        (members[1] as any).principal = '200';
        (members[0] as any).loanPurposeId = 7;
      }
      const rows = component.buildRequestData();
      const data = rows.map((r: any) => (kind === 'glim' ? JSON.parse(r.body) : r));
      expect(data.length).toBe(2);
      expect(data[0].isParentAccount).toBe(true);
      expect(data[1].isParentAccount).toBeUndefined();
      expect(data[0].applicationId).toBe(data[1].applicationId);
      expect(data[1].lastApplication).toBe(true);
      expect(data[0].applicationId).toBeGreaterThan(0);
      expect(data[0].applicationId).toBeLessThan(1e10);
      if (kind === 'glim') {
        expect(data[0].totalLoan).toBe(300);
        expect(data[0].principal).toBe(100);
        expect(data[0].loanPurposeId).toBe(7);
      }
    });
    it(kind + ' retains draft on failure and blocks duplicate clicks through successful cleanup', async () => {
      const { component, response, endpoint } = setup();
      const pending = component.submit();
      component.submit();
      await Promise.resolve();
      expect(endpoint).toHaveBeenCalledTimes(1);
      response.next(kind === 'glim' ? [{ statusCode: 200 }, { statusCode: 200 }] : { resourceId: 10 });
      response.complete();
      await pending;
      expect(component.draftPanel.finishSubmission).toHaveBeenCalledTimes(1);
      await component.submit();
      expect(endpoint).toHaveBeenCalledTimes(1);
    });
    it(kind + ' refuses members who are no longer active before posting', async () => {
      const { component, endpoint } = setup();
      component.groupsService.getGroupData = () => of({ activeClientMembers: [] });
      await component.submit();
      expect(endpoint).not.toHaveBeenCalled();
      expect(component.submitError).toContain('no longer active');
    });
    it(kind + ' keeps its working copy when submission is rejected', async () => {
      const { component, response } = setup();
      const pending = component.submit();
      await Promise.resolve();
      if (kind === 'glim') {
        response.next([{ statusCode: 200 }, { statusCode: 400 }]);
        response.complete();
      } else {
        response.error({ status: 400 });
      }
      await pending;
      expect(component.draftPanel.finishSubmission).not.toHaveBeenCalled();
      expect(component.submitted).not.toBe(true);
    });
    if (kind === 'glim') {
      it('formats restored optional loan dates using the declared API date format', () => {
        const { component } = setup();
        component.loansAccountTermsStep.loansAccountTerms = {
          repaymentsStartingFromDate: new Date(2027, 0, 4),
          interestChargedFromDate: '',
        };
        const data = JSON.parse(component.buildRequestData()[0].body);
        expect(data.repaymentsStartingFromDate).toBe('04 December 2026');
        expect(data.interestChargedFromDate).toBeUndefined();
      });
      it('does not clear the draft for an unrecognised batch response', async () => {
        const { component, response } = setup();
        const pending = component.submit();
        await Promise.resolve();
        response.next([{}, {}]);
        response.complete();
        await pending;
        expect(component.draftPanel.finishSubmission).not.toHaveBeenCalled();
        expect(component.submitted).not.toBe(true);
      });
    }
  }
});

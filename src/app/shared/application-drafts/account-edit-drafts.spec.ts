import { FormControl, FormGroup } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { EditSavingsAccountComponent } from 'app/savings/edit-savings-account/edit-savings-account.component';

describe('Savings edit saved progress', () => {
  function setup() {
    const fresh = {
      id: 22,
      clientId: 1115,
      status: { submittedAndPendingApproval: true },
      productOptions: [{ id: 4 }],
    };
    const service: any = {
      getSavingsAccountAndTemplate: jasmine.createSpy().and.returnValue(of(fresh)),
      getSavingsAccountTemplate: jasmine.createSpy().and.returnValue(of({ fieldOfficerOptions: [] })),
    };
    const component = new EditSavingsAccountComponent(
      { data: of({ savingsAccountAndTemplate: fresh }) } as any,
      {} as any,
      {} as any,
      service,
      {} as any,
      { detectChanges: () => terms.get('currencyCode').setValue('NGN', { emitEvent: false }) } as any,
    );
    const details = new FormGroup({ productId: new FormControl(4), externalId: new FormControl('UNSAVED') });
    const terms = new FormGroup({
      nominalAnnualInterestRate: new FormControl(7),
      currencyCode: new FormControl({ value: 'NGN', disabled: true }),
    });
    component.savingsAccountDetailsStep = { savingsAccountDetailsForm: details } as any;
    component.savingsAccountTermsStep = { savingsAccountTermsForm: terms } as any;
    component.savingsAccountChargesStep = { chargesDataSource: [], pristine: true } as any;
    component.draftStepper = { selectedIndex: 0, steps: { length: 4 } } as any;
    const saved = {
      step: 2,
      state: {
        details: { productId: 4, externalId: 'SAVED' },
        terms: { nominalAnnualInterestRate: 9, currencyCode: 'USD' },
        charges: [{ id: 8, amount: 20 }],
      },
    };
    return { component, service, fresh, details, terms, saved };
  }
  it('isolates the existing account and restores the saved step without overriding disabled fields', async () => {
    const { component, details, terms, saved } = setup();
    expect(component.draftScope).toEqual({ workflow: 'savings', context: 'account', entityId: 22 });
    await component.restoreDraft(saved);
    expect(details.value.externalId).toBe('SAVED');
    expect(terms.value.nominalAnnualInterestRate).toBe(9);
    expect(terms.get('currencyCode').value).toBe('NGN');
    expect(component.draftStepper.selectedIndex).toBe(2);
    expect(component.captureDraft().state.charges).toEqual(saved.state.charges);
  });
  it('keeps unsaved entries if the account is no longer pending', async () => {
    const { component, fresh, details, saved } = setup();
    fresh.status.submittedAndPendingApproval = false;
    await expectAsync(component.restoreDraft(saved)).toBeRejected();
    expect(details.value.externalId).toBe('UNSAVED');
  });
  it('keeps unsaved entries if a saved product is no longer available', async () => {
    const { component, details, saved } = setup();
    saved.state.details.productId = 999;
    await expectAsync(component.restoreDraft(saved)).toBeRejected();
    expect(details.value.externalId).toBe('UNSAVED');
  });
  it('keeps unsaved entries if template access is rejected', async () => {
    const { component, service, details, saved } = setup();
    service.getSavingsAccountTemplate.and.returnValue(throwError({ status: 403 }));
    await expectAsync(component.restoreDraft(saved)).toBeRejected();
    expect(details.value.externalId).toBe('UNSAVED');
  });
});

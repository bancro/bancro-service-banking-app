import { UntypedFormBuilder } from '@angular/forms';
import { BehaviorSubject, Subject } from 'rxjs';
import { fakeAsync, tick } from '@angular/core/testing';
import { CreateRuleComponent } from './create-rule.component';
describe('Native create accounting rule', () => {
  let component: CreateRuleComponent;
  let route: BehaviorSubject<any>;
  let response: Subject<any>;
  let service: any;
  let router: any;
  let grants: string[];
  let template: any;
  beforeEach(() => {
    template = {
      allowedOffices: [{ id: 1, name: 'Local office' }],
      allowedAccounts: [
        { id: 7, name: 'Debit', glCode: 'D' },
        { id: 8, name: 'Credit', glCode: 'C' },
      ],
      allowedDebitTagOptions: [{ id: 3, name: 'Debit tag' }],
      allowedCreditTagOptions: [{ id: 4, name: 'Credit tag' }],
    };
    route = new BehaviorSubject({
      accountingRulesTemplate: template,
      accountingRule: {
        id: 22,
        name: 'Local rule',
        officeId: 1,
        debitAccounts: [{ id: 7 }],
        creditAccounts: [{ id: 8 }],
        description: 'Test',
      },
    });
    response = new Subject();
    grants = ['ALL_FUNCTIONS'];
    router = { navigate: jasmine.createSpy() };
    service = {
      createAccountingRule: jasmine.createSpy().and.returnValue(response),
      updateAccountingRule: jasmine.createSpy().and.returnValue(response),
    };
    component = new CreateRuleComponent(new UntypedFormBuilder(), service, { data: route } as any, router, {
      getCredentials: () => ({ permissions: grants }),
    } as any);
  });
  afterEach(() => component.ngOnDestroy());
  function fill() {
    component.accountingRuleForm.patchValue({
      name: ' Local rule ',
      officeId: 1,
      accountToDebit: 7,
      accountToCredit: 8,
      description: ' Test ',
    });
    component.accountingRuleForm.markAsDirty();
  }
  function payload() {
    return service.createAccountingRule.calls.mostRecent().args[0];
  }
  it('rejects blank names, oversized descriptions and empty tag arrays', () => {
    fill();
    component.accountingRuleForm.get('name').setValue('  ');
    component.submit();
    expect(service.createAccountingRule).not.toHaveBeenCalled();
    fill();
    component.accountingRuleForm.get('description').setValue('x'.repeat(501));
    component.submit();
    expect(service.createAccountingRule).not.toHaveBeenCalled();
    fill();
    component.accountingRuleForm.get('debitRuleType').setValue('listOfAccounts');
    component.submit();
    expect(component.accountingRuleForm.hasError('postingSides')).toBe(true);
    expect(service.createAccountingRule).not.toHaveBeenCalled();
  });
  it('sends only the selected posting mode and preserves false flags', () => {
    fill();
    component.submit();
    expect(payload()).toEqual({
      name: 'Local rule',
      officeId: 1,
      description: 'Test',
      accountToDebit: 7,
      accountToCredit: 8,
      allowMultipleDebitEntries: false,
      allowMultipleCreditEntries: false,
    });
  });
  it('supports tagged debit and fixed credit without stale account fields', () => {
    fill();
    component.accountingRuleForm.get('debitRuleType').setValue('listOfAccounts');
    component.toggleTag('debit', 3, true);
    component.toggleTag('debit', 3, true);
    component.submit();
    expect(payload().debitTags).toEqual([3]);
    expect(payload().accountToDebit).toBeUndefined();
    expect(payload().allowMultipleDebitEntries).toBe(false);
    expect(payload().accountToCredit).toBe(8);
  });
  it('switching modes clears stale tags and multiple-entry flags', () => {
    fill();
    component.accountingRuleForm.get('creditRuleType').setValue('listOfAccounts');
    component.toggleTag('credit', 4, true);
    component.accountingRuleForm.get('allowMultipleCreditEntries').setValue(true);
    component.accountingRuleForm.get('creditRuleType').setValue('fixedAccount');
    expect(component.accountingRuleForm.value.creditTags).toEqual([]);
    expect(component.accountingRuleForm.value.allowMultipleCreditEntries).toBe(false);
    expect(component.accountingRuleForm.invalid).toBe(true);
  });
  it('rejects options outside the resolved template', () => {
    fill();
    component.accountingRuleForm.get('accountToDebit').setValue(999);
    component.submit();
    expect(component.error).toContain('available options');
    expect(service.createAccountingRule).not.toHaveBeenCalled();
  });
  it('guards duplicate submission and navigates to the confirmed rule', () => {
    fill();
    component.submit();
    component.submit();
    expect(service.createAccountingRule).toHaveBeenCalledTimes(1);
    response.next({ resourceId: 22 });
    response.complete();
    expect(router.navigate).toHaveBeenCalledWith(['/accounting/accounting-rules/view', 22]);
    expect(component.pending).toBe(false);
  });
  it('retains values on failure and Cancel never submits', () => {
    fill();
    component.submit();
    response.error({ status: 409 });
    expect(component.error).toContain('retained');
    expect(component.pending).toBe(false);
    expect(component.accountingRuleForm.value.name).toBe(' Local rule ');
    component.cancel();
    expect(service.createAccountingRule).toHaveBeenCalledTimes(1);
    expect(router.navigate).toHaveBeenCalled();
  });
  it('does not assume queued approval is a completed save', () => {
    fill();
    component.submit();
    response.next({ commandId: 5 });
    response.complete();
    expect(component.notice).toContain('approval');
    expect(router.navigate).not.toHaveBeenCalled();
    component.submit();
    expect(service.createAccountingRule).toHaveBeenCalledTimes(1);
  });
  it('rechecks permission and guards navigation while pending', () => {
    fill();
    grants = [];
    component.submit();
    expect(service.createAccountingRule).not.toHaveBeenCalled();
    grants = ['ALL_FUNCTIONS'];
    component.submit();
    component.cancel();
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('handles timeouts and cleans up route subscriptions', fakeAsync(() => {
    fill();
    component.submit();
    tick(30001);
    expect(component.pending).toBe(false);
    component.submit();
    expect(response.observers.length).toBe(1);
    route.next({
      accountingRulesTemplate: template,
      accountingRule: {
        id: 23,
        name: 'Next',
        officeId: 1,
        debitTags: [{ tag: { id: 3 } }],
        creditTags: [{ tag: { id: 4 } }],
      },
    });
    expect(response.observers.length).toBe(0);
    expect(component.pending).toBe(false);
  }));
  it('allows the same eligible GL on both independently selected posting sides', () => {
    fill();
    component.accountingRuleForm.patchValue({ accountToCredit: 7 });
    component.submit();
    expect(payload().accountToDebit).toBe(7);
    expect(payload().accountToCredit).toBe(7);
  });
});

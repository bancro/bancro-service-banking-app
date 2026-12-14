import { UntypedFormBuilder } from '@angular/forms';
import { Subject, of } from 'rxjs';
import { MakeRepaymentComponent } from './make-repayment.component';

describe('MakeRepaymentComponent submission', () => {
  let component: MakeRepaymentComponent;
  let api: any;
  let router: any;
  let funding: any;
  let auth: any;
  let request: Subject<any>;
  const day = new Date(2026, 11, 3);
  beforeEach(() => {
    request = new Subject<any>();
    api = { submitLoanActionButton: jasmine.createSpy('submitLoanActionButton').and.returnValue(request) };
    router = { navigate: jasmine.createSpy('navigate') };
    funding = { account: jasmine.createSpy('account'), repay: jasmine.createSpy('repay').and.returnValue(request) };
    auth = { getCredentials: () => ({ permissions: ['ALL_FUNCTIONS'] }) };
    api.getLoanAccountResource = jasmine
      .createSpy('getLoanAccountResource')
      .and.returnValue(
        of({ id: 26, clientId: 1, clientOfficeId: 1, currency: { code: 'NGN' }, linkedAccount: { id: 10 } }),
      );
    const route: any = { snapshot: { params: { loanId: '26' } } };
    const dates: any = { formatDate: jasmine.createSpy('formatDate').and.returnValue('03 December 2026') };
    const settings: any = { businessDate: day, dateFormat: 'dd MMMM yyyy', language: { code: 'en' } };
    component = new MakeRepaymentComponent(
      new UntypedFormBuilder(),
      api,
      route,
      router,
      dates,
      settings,
      funding,
      auth,
    );
    component.dataObject = { paymentTypeOptions: [], amount: 150, type: { code: 'loanTransactionType.repayment' } };
    component.ngOnInit();
    component.repaymentLoanForm.patchValue({ transactionAmount: 150, transactionDate: day });
  });
  afterEach(() => component.ngOnDestroy());
  it('blocks invalid submissions', () => {
    component.repaymentLoanForm.reset();
    component.submit();
    expect(api.submitLoanActionButton).not.toHaveBeenCalled();
  });
  it('sends one request while saving and returns to the correct account tab', () => {
    const busy: boolean[] = [];
    component.savingChange.subscribe((value) => busy.push(value));
    component.submit();
    component.submit();
    expect(api.submitLoanActionButton).toHaveBeenCalledTimes(1);
    expect(component.isSubmitting).toBe(true);
    request.next({ resourceId: 8 });
    request.complete();
    expect(router.navigate.calls.mostRecent().args[0]).toEqual(['../../transactions']);
    expect(busy).toEqual([true, false]);
  });
  it('keeps entered values after an error and permits an explicit retry', () => {
    const original = { ...component.repaymentLoanForm.value };
    component.submit();
    request.error({ status: 400 });
    expect(component.repaymentLoanForm.value).toEqual(original);
    expect(component.isSubmitting).toBe(false);
    expect(component.submitError).toBeTruthy();
    expect(router.navigate).not.toHaveBeenCalled();
    api.submitLoanActionButton.and.returnValue(new Subject<any>());
    component.submit();
    expect(api.submitLoanActionButton).toHaveBeenCalledTimes(2);
  });
  it('releases its request when the view is destroyed', () => {
    component.submit();
    component.ngOnDestroy();
    expect(request.observers.length).toBe(0);
    expect(component.isSubmitting).toBe(false);
  });
  it('preserves the repayment command and formats a copy of the date', () => {
    component.submit();
    const args = api.submitLoanActionButton.calls.mostRecent().args;
    expect(args[0]).toBe('26');
    expect(args[2]).toBe('repayment');
    expect(args[1].transactionDate).toBe('03 December 2026');
    expect(component.repaymentLoanForm.value.transactionDate).toBe(day);
  });
  it('includes optional payment details only while enabled', () => {
    component.addPaymentDetails();
    component.repaymentLoanForm.patchValue({ receiptNumber: 'R-26' });
    expect(component.repaymentLoanForm.value.receiptNumber).toBe('R-26');
    component.addPaymentDetails();
    expect(component.repaymentLoanForm.contains('receiptNumber')).toBe(false);
  });

  function funded() {
    funding.account.and.returnValue(
      of({
        id: 10,
        clientId: 1,
        accountNo: '00010',
        status: { active: true },
        currency: { code: 'NGN' },
        summary: { accountBalance: 1000 },
      }),
    );
    component.changeFunding('account');
  }
  it('automatically verifies the linked savings and sends one atomic transfer, not a receipt', () => {
    funded();
    component.submit();
    component.submit();
    expect(funding.account).toHaveBeenCalledWith(10);
    expect(funding.repay).toHaveBeenCalledTimes(1);
    expect(api.submitLoanActionButton).not.toHaveBeenCalled();
    expect(funding.repay.calls.mostRecent().args[0]).toEqual(
      jasmine.objectContaining({
        fromAccountId: 10,
        fromAccountType: 2,
        toAccountId: 26,
        toAccountType: 1,
        transferAmount: 150,
        fromClientId: 1,
        toClientId: 1,
      }),
    );
  });
  it('does not treat a queued maker-checker command as a completed debit', () => {
    funded();
    component.submit();
    request.next({ commandId: 101 });
    request.complete();
    expect(router.navigate).not.toHaveBeenCalled();
    expect(component.notice).toContain('approval');
    component.submit();
    expect(funding.repay).toHaveBeenCalledTimes(1);
  });
  it('blocks resubmission after an ambiguous transport failure and retains entries', () => {
    funded();
    component.submit();
    request.error({ status: 0 });
    expect(component.uncertain).toBe(true);
    expect(component.repaymentLoanForm.value.transactionAmount).toBe(150);
    component.submit();
    expect(funding.repay).toHaveBeenCalledTimes(1);
  });
  it('does not mistake a rolled-back resource ID for a completed funded repayment', () => {
    funded();
    component.submit();
    request.next({ resourceId: 31, commandId: 101, rollbackTransaction: true });
    request.complete();
    expect(router.navigate).not.toHaveBeenCalled();
    expect(component.notice).toContain('No completed repayment');
    component.submit();
    expect(funding.repay).toHaveBeenCalledTimes(1);
  });
  it('blocks an unconfirmed empty success', () => {
    funded();
    component.submit();
    request.next({});
    request.complete();
    expect(component.uncertain).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
  });
  for (const invalid of [{ clientId: 2 }, { status: { active: false } }, { currency: { code: 'USD' } }]) {
    it('rejects an ineligible source ' + JSON.stringify(invalid), () => {
      funded();
      funding.account.and.returnValue(of({ ...component.source, ...invalid }));
      component.selectSource({ id: 11 });
      component.submit();
      expect(component.source).toBeNull();
      expect(component.fundingError).toBeTruthy();
      expect(funding.repay).not.toHaveBeenCalled();
    });
  }
  it('does not offer funding for goodwill credits or other commands', () => {
    component.dataObject.type.code = 'loanTransactionType.goodwillCredit';
    component.changeFunding('account');
    component.submit();
    expect(api.getLoanAccountResource).not.toHaveBeenCalled();
    expect(funding.repay).not.toHaveBeenCalled();
  });
  it('does not fund without account-transfer permission', () => {
    auth.getCredentials = () => ({ permissions: ['REPAYMENT_LOAN'] });
    component.changeFunding('account');
    component.submit();
    expect(api.getLoanAccountResource).not.toHaveBeenCalled();
    expect(funding.repay).not.toHaveBeenCalled();
  });
  it('rejects future dates and non-positive amounts before submitting', () => {
    component.repaymentLoanForm.patchValue({ transactionDate: new Date(2027, 0, 1) });
    component.submit();
    component.repaymentLoanForm.patchValue({ transactionDate: day, transactionAmount: 0 });
    component.submit();
    expect(api.submitLoanActionButton).not.toHaveBeenCalled();
  });
  it('cancels stale source requests so a former selection cannot replace the new one', () => {
    funded();
    const stale = new Subject<any>();
    funding.account.and.returnValue(stale);
    component.selectSource({ id: 11 });
    const latest = new Subject<any>();
    funding.account.and.returnValue(latest);
    component.selectSource({ id: 12 });
    expect(stale.observers.length).toBe(0);
    latest.next({ id: 12, clientId: 1, status: { active: true }, currency: { code: 'NGN' } });
    stale.next({ id: 11 });
    expect(component.source.id).toBe(12);
  });
});

import { FormBuilder } from '@angular/forms';
import { of, Subject } from 'rxjs';
import { SavingsAccountTransactionsComponent } from './savings-account-transactions.component';

describe('Savings transaction submission', () => {
  function setup() {
    const response = new Subject<any>();
    const service: any = { executeSavingsAccountTransactionsCommand: jasmine.createSpy().and.returnValue(response) };
    const router: any = { navigate: jasmine.createSpy() };
    const date = new Date(2026, 11, 4);
    const component = new SavingsAccountTransactionsComponent(
      new FormBuilder(),
      {
        data: of({ savingsAccountActionData: { paymentTypeOptions: [] } }),
        snapshot: { params: { name: 'Withdrawal', savingAccountId: '63' } },
      } as any,
      router,
      { formatDate: () => '04 December 2026' } as any,
      service,
      { businessDate: date, language: { code: 'en' }, dateFormat: 'dd MMMM yyyy' } as any,
    );
    component.ngOnInit();
    component.savingAccountTransactionForm.patchValue({ transactionAmount: 1234.56, paymentTypeId: 1 });
    return { component, response, service, router, date };
  }
  it('blocks duplicate clicks and preserves numeric precision and form date', () => {
    const { component, service, response, date } = setup();
    component.submit();
    component.submit();
    expect(service.executeSavingsAccountTransactionsCommand).toHaveBeenCalledTimes(1);
    expect(service.executeSavingsAccountTransactionsCommand.calls.mostRecent().args[2].transactionAmount).toBe(1234.56);
    expect(component.savingAccountTransactionForm.value.transactionDate).toEqual(date);
    response.next({ resourceId: 100 });
    response.complete();
    component.submit();
    expect(service.executeSavingsAccountTransactionsCommand).toHaveBeenCalledTimes(1);
  });
  it('preserves entries and shows a contextual message when submission fails', () => {
    const { component, response, router } = setup();
    component.submit();
    response.error({ status: 400 });
    expect(component.submitting).toBe(false);
    expect(component.savingAccountTransactionForm.value.transactionAmount).toBe(1234.56);
    expect(component.submitError).toContain('Savings withdrawal');
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('rejects zero, negative and missing payment type before calling the API', () => {
    const { component, service } = setup();
    [0, -10].forEach((value) => {
      component.savingAccountTransactionForm.patchValue({ transactionAmount: value });
      component.submit();
    });
    component.savingAccountTransactionForm.patchValue({ transactionAmount: 10, paymentTypeId: '' });
    component.submit();
    expect(service.executeSavingsAccountTransactionsCommand).not.toHaveBeenCalled();
  });
  it('adds and removes optional reference fields consistently', () => {
    const { component } = setup();
    component.addPaymentDetails();
    expect(component.savingAccountTransactionForm.contains('accountNumber')).toBe(true);
    component.addPaymentDetails();
    expect(component.savingAccountTransactionForm.contains('accountNumber')).toBe(false);
  });
});

import { Subject } from 'rxjs';
import { CreateFixedDepositAccountComponent } from './create-fixed-deposit-account.component';
describe('Fixed deposit creation feedback', () => {
  it('retains the submitted data and names a rejected field without navigating away', () => {
    const component: any = Object.create(CreateFixedDepositAccountComponent.prototype);
    const response = new Subject<any>();
    component.fixedDepositsService = { createFixedDepositAccount: () => response };
    component.snackBar = { open: jasmine.createSpy('open') };
    component.router = { navigate: jasmine.createSpy('navigate') };
    const payload = { depositAmount: 1000, note: 'Synthetic retained draft' };
    component.createFixedDepositThroughCoreApi(payload);
    response.error({
      status: 400,
      error: { errors: [{ parameterName: 'depositAmount', defaultUserMessage: 'Amount is below product minimum.' }] },
    });
    const message = component.snackBar.open.calls.mostRecent().args[0];
    expect(message).toContain('Fixed deposits / Create investment');
    expect(message).toContain('Deposit Amount');
    expect(component.router.navigate).not.toHaveBeenCalled();
    expect(component.isSubmitting).toBe(false);
    expect(payload).toEqual({ depositAmount: 1000, note: 'Synthetic retained draft' });
  });
  it('does not expose technical failures or suggest blind retry', () => {
    const component: any = Object.create(CreateFixedDepositAccountComponent.prototype);
    const message = component.resolveCreateErrorMessage({
      status: 500,
      error: { developerMessage: 'SQL password=hidden' },
    });
    expect(message).toContain('history before trying again');
    expect(message).not.toContain('hidden');
  });
});

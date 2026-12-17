import { BehaviorSubject, Subject, of, throwError } from 'rxjs';
import { ViewAccountTransferComponent } from './view-account-transfer.component';

describe('Transfer destination account routing', () => {
  let component: ViewAccountTransferComponent;
  let route: BehaviorSubject<any>;
  let service: any;
  const transfer = (type = 2, id = 39) => ({ toClient: { id: 46 }, toAccount: { id }, toAccountType: { id: type } });
  const accounts = (type: number) => ({ savingsAccounts: [{ id: 39, depositType: { id: type } }] });
  beforeEach(() => {
    route = new BehaviorSubject({ viewAccountTransferData: transfer() });
    service = { getClientAccountData: jasmine.createSpy().and.returnValue(of(accounts(200))) };
  });
  afterEach(() => {
    component?.ngOnDestroy();
    route.complete();
  });
  function create() {
    component = new ViewAccountTransferComponent({ data: route } as any, {} as any, service);
  }
  [
    [100, 'savings-accounts/39/transactions'],
    [400, 'savings-accounts/39/transactions'],
    [200, 'fixed-deposits-accounts/39'],
    [300, 'recurringdeposits/39'],
  ].forEach(([type, path]) => {
    it(`resolves deposit type ${type} using the owning customer account list`, () => {
      service.getClientAccountData.and.returnValue(of(accounts(Number(type))));
      create();
      expect(service.getClientAccountData).toHaveBeenCalledWith('46');
      expect(component.destinationAccountUrl).toBe(`/#/clients/46/${path}`);
    });
  });
  it('routes a loan directly without a savings lookup', () => {
    route.next({ viewAccountTransferData: transfer(1) });
    create();
    expect(component.destinationAccountUrl).toBe('/#/clients/46/loans-accounts/39/general');
    expect(service.getClientAccountData).not.toHaveBeenCalled();
  });
  it('does not guess the account type when access fails', () => {
    service.getClientAccountData.and.returnValue(throwError(() => new Error('Forbidden')));
    create();
    expect(component.destinationAccountUrl).toBeNull();
  });
  it('does not link an account absent from the customer list', () => {
    service.getClientAccountData.and.returnValue(of({ savingsAccounts: [{ id: 40, depositType: { id: 100 } }] }));
    create();
    expect(component.destinationAccountUrl).toBeNull();
  });
  it('does not guess an unknown deposit type', () => {
    service.getClientAccountData.and.returnValue(of(accounts(999)));
    create();
    expect(component.destinationAccountUrl).toBeNull();
  });
  it('does not fabricate a customer route for group-only transfers', () => {
    route.next({ viewAccountTransferData: { ...transfer(), toClient: null } });
    create();
    expect(component.destinationAccountUrl).toBeNull();
    expect(service.getClientAccountData).not.toHaveBeenCalled();
  });
  it('cancels stale lookups when navigating to another transfer', () => {
    const pending = new Subject<any>();
    service.getClientAccountData.and.returnValue(pending);
    create();
    route.next({ viewAccountTransferData: transfer(1, 55) });
    pending.next(accounts(200));
    expect(component.destinationAccountUrl).toBe('/#/clients/46/loans-accounts/55/general');
    pending.complete();
  });
  it('unsubscribes when the view is destroyed', () => {
    create();
    component.ngOnDestroy();
    route.next({ viewAccountTransferData: transfer(1, 55) });
    expect(component.destinationAccountUrl).toBe('/#/clients/46/fixed-deposits-accounts/39');
  });
});

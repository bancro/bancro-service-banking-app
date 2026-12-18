import { UntypedFormBuilder } from '@angular/forms';
import { of, Subject, throwError } from 'rxjs';
import { MakeAccountTransfersComponent } from './make-account-transfers.component';

describe('Account transfer selection and submission', () => {
  let c: MakeAccountTransfersComponent;
  let service: any;
  let clients: any;
  let router: any;
  const customer = { id: 1116, displayName: 'Synthetic customer', officeId: 1 };
  const template = {
    fromClient: customer,
    fromOffice: { id: 1, name: 'Head Office' },
    fromAccount: { id: 63, accountNo: '000000063', productName: 'Savings' },
    fromAccountType: { id: 2, value: 'Savings' },
    currency: { code: 'NGN' },
    toOfficeOptions: [{ id: 1 }],
    toAccountTypeOptions: [{ id: 2 }],
    toAccountOptions: [{ id: 70, accountNo: '000000070', productName: 'Savings' }],
  };
  beforeEach(() => {
    service = {
      newAccountTranferResource: jasmine.createSpy().and.returnValue(of(template)),
      createAccountTransfer: jasmine.createSpy().and.returnValue(of({ resourceId: 99 })),
    };
    clients = { getFilteredClients: jasmine.createSpy().and.returnValue(of({ pageItems: [customer] })) };
    router = { navigate: jasmine.createSpy() };
    c = new MakeAccountTransfersComponent(
      new UntypedFormBuilder(),
      {
        data: of({ accountTransferTemplate: template }),
        snapshot: { queryParams: { accountType: 'fromsavings', savingsId: 63 } },
      } as any,
      router,
      service,
      { formatDate: () => '04 December 2026' } as any,
      { businessDate: new Date(2026, 11, 4), dateFormat: 'dd MMMM yyyy', language: { code: 'en' } } as any,
      clients,
    );
    c.ngOnInit();
    c.ngAfterViewInit();
  });
  afterEach(() => c.ngOnDestroy());
  function valid() {
    c.makeAccountTransferForm.patchValue({
      toOfficeId: 1,
      toClientId: customer,
      toAccountType: 2,
      toAccountId: 70,
      transferAmount: 1,
      transferDescription: 'Synthetic transfer',
    });
  }
  it('loads accounts when a customer object is selected, not just while typing', () => {
    c.makeAccountTransferForm.patchValue({ toOfficeId: 1, toClientId: customer });
    expect(service.newAccountTranferResource).toHaveBeenCalledWith(63, '2', { toOfficeId: 1, toClientId: 1116 });
    expect(c.toAccountData[0].id).toBe(70);
  });
  it('does not accept unconfirmed customer search text as a customer ID', () => {
    valid();
    c.makeAccountTransferForm.get('toClientId').setValue('Synthetic');
    c.submit();
    expect(c.makeAccountTransferForm.value.toAccountId).toBeNull();
    expect(service.createAccountTransfer).not.toHaveBeenCalled();
  });
  it('clears dependent customer/account values when office changes and retains the amount', () => {
    valid();
    c.changeEvent('office');
    expect(c.makeAccountTransferForm.value.toClientId).toBeNull();
    expect(c.makeAccountTransferForm.value.toAccountId).toBeNull();
    expect(c.makeAccountTransferForm.value.transferAmount).toBe(1);
  });
  it('cancels stale account responses after a new customer selection', () => {
    const old = new Subject<any>();
    const latest = new Subject<any>();
    service.newAccountTranferResource.and.returnValues(old, latest);
    c.makeAccountTransferForm.patchValue({ toOfficeId: 1, toClientId: customer });
    c.makeAccountTransferForm.get('toClientId').setValue({ ...customer, id: 1117 });
    latest.next({ ...template, toAccountOptions: [{ id: 80 }] });
    old.next(template);
    expect(c.toAccountData.map((a: any) => a.id)).toEqual([80]);
  });
  it('requires a currently eligible destination and positive amount', () => {
    valid();
    c.makeAccountTransferForm.patchValue({ toAccountId: 999 });
    c.submit();
    expect(service.createAccountTransfer).not.toHaveBeenCalled();
    c.makeAccountTransferForm.patchValue({ toAccountId: 70, transferAmount: 0 });
    c.submit();
    expect(service.createAccountTransfer).not.toHaveBeenCalled();
  });
  it('sends original account IDs and the selected customer; a pending request cannot be sent twice', () => {
    const pending = new Subject<any>();
    service.createAccountTransfer.and.returnValue(pending);
    valid();
    c.submit();
    c.submit();
    expect(service.createAccountTransfer).toHaveBeenCalledTimes(1);
    expect(service.createAccountTransfer.calls.mostRecent().args[0]).toEqual(
      jasmine.objectContaining({
        fromAccountId: 63,
        fromAccountType: '2',
        fromOfficeId: 1,
        toAccountId: 70,
        toClientId: 1116,
        transferAmount: 1,
      }),
    );
    pending.next({ resourceId: 99 });
    expect(router.navigate).toHaveBeenCalled();
  });
  it('retains values on a rejected transfer and never reports it as successful', () => {
    service.createAccountTransfer.and.returnValue(throwError({ status: 400 }));
    valid();
    c.submit();
    expect(c.makeAccountTransferForm.value.transferAmount).toBe(1);
    expect(c.error).toContain('Account transfer');
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('locks ambiguous outcomes to avoid a second money movement', () => {
    service.createAccountTransfer.and.returnValue(throwError({ status: 0 }));
    valid();
    c.submit();
    c.submit();
    expect(service.createAccountTransfer).toHaveBeenCalledTimes(1);
    expect(c.notice).toContain('could not be confirmed');
  });
  it('recognizes maker/checker pending approval even when a resource ID is present', () => {
    service.createAccountTransfer.and.returnValue(of({ commandId: 77, resourceId: 99, rollbackTransaction: true }));
    valid();
    c.submit();
    c.submit();
    expect(c.notice).toContain('approval');
    expect(service.createAccountTransfer).toHaveBeenCalledTimes(1);
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('preserves amount and notes when account lookup fails', () => {
    valid();
    service.newAccountTranferResource.and.returnValue(throwError({ status: 500 }));
    c.changeEvent('type');
    expect(c.error).toContain('destination account');
    expect(c.toAccountData).toEqual([]);
    expect(c.makeAccountTransferForm.value.transferDescription).toBe('Synthetic transfer');
  });
});

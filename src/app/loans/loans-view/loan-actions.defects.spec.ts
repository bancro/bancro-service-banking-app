import { of, Subject } from 'rxjs';
import { UntypedFormBuilder } from '@angular/forms';
import { LoansAccountCloseComponent } from './loan-account-actions/loans-account-close/loans-account-close.component';
import { LoansViewComponent } from './loans-view.component';
import { ExternalAssetOwnerTabComponent } from './external-asset-owner-tab/external-asset-owner-tab.component';
import { ExternalAssetOwner } from '../services/external-asset-owner';

describe('Loan close defect feedback', () => {
  let component: LoansAccountCloseComponent, response: Subject<any>, service: any, router: any, snack: any;
  beforeEach(() => {
    response = new Subject();
    service = { submitLoanActionButton: jasmine.createSpy().and.returnValue(response) };
    router = { navigate: jasmine.createSpy() };
    snack = { open: jasmine.createSpy() };
    component = new LoansAccountCloseComponent(
      new UntypedFormBuilder(),
      service,
      { snapshot: { params: { loanId: 80 } } } as any,
      router,
      { formatDate: () => '2026-12-17' } as any,
      { language: { code: 'en' }, dateFormat: 'yyyy-MM-dd', businessDate: new Date(2026, 11, 17) } as any,
      snack,
    );
    component.dataObject = { date: '2026-12-17' };
    component.ngOnInit();
    component.closeLoanForm.patchValue({ note: 'Retain this instruction' });
  });
  it('prevents repeat posts while pending and reports completed closure', () => {
    component.submit();
    component.submit();
    expect(service.submitLoanActionButton).toHaveBeenCalledTimes(1);
    response.next({ resourceId: 80 });
    expect(snack.open.calls.mostRecent().args[0]).toContain('completed');
    expect(router.navigate).toHaveBeenCalled();
  });
  it('does not call an approval-queued closure completed even with a resource ID', () => {
    component.submit();
    response.next({ resourceId: 80, rollbackTransaction: true });
    expect(snack.open.calls.mostRecent().args[0]).toContain('submitted for approval');
  });
  it('retains inputs and names the failed action/field', () => {
    component.submit();
    response.error({ error: { errors: [{ parameterName: 'transactionDate' }] } });
    expect(component.actionError).toContain('Loans / Close loan');
    expect(component.actionError).toContain('transactionDate');
    expect(component.closeLoanForm.value.note).toBe('Retain this instruction');
    expect(component.submitting).toBe(false);
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('maps the core date rejection to Closed On rather than the misleading id parameter', () => {
    component.submit();
    response.error({
      error: {
        errors: [
          {
            parameterName: 'id',
            userMessageGlobalisationCode: 'error.msg.loan.close.loan.must.occur.on.or.after.latest.transaction.date',
          },
        ],
      },
    });
    expect(component.actionError).toContain('Closed On');
    expect(component.actionError).toContain('after the latest transaction date');
    expect(component.actionError).not.toContain('(id)');
    expect(component.closeLoanForm.value.note).toBe('Retain this instruction');
  });
});

for (const action of ['recovery', 'sale']) {
  describe('Loan ' + action + ' defect feedback', () => {
    let component: any, response: Subject<any>, confirmation: Subject<any>, service: any, snack: any;
    const run = () => (action === 'recovery' ? component.recoverFromGuarantor() : component.cancelSaleLoan());
    const confirm = () => confirmation.next(action === 'recovery' ? { confirm: true } : { cancel: true });
    beforeEach(() => {
      response = new Subject();
      confirmation = new Subject();
      snack = { open: jasmine.createSpy() };
      service = {
        loanActionButtons: jasmine.createSpy().and.returnValue(response),
        executeExternalAssetOwnerTransferCommand: jasmine.createSpy().and.returnValue(response),
      };
      const dialog: any = { open: () => ({ afterClosed: () => confirmation }) };
      if (action === 'recovery') {
        component = new LoansViewComponent(
          {
            snapshot: { params: { loanId: 80 } },
            data: of({
              loanDetailsData: { clientId: 1, status: { active: true, value: 'Active' } },
              loanDatatables: [],
              loanArrearsDelinquencyConfig: {},
            }),
          } as any,
          {} as any,
          service,
          dialog,
          snack,
        );
      } else {
        component = new ExternalAssetOwnerTabComponent(
          {
            data: of({
              loanTransfersData: {
                content: [
                  {
                    transferId: 42,
                    transferExternalId: 'pending-42',
                    status: 'PENDING',
                    owner: { externalId: 'synthetic' },
                  },
                ],
              },
            }),
          } as any,
          {} as any,
          dialog,
          new ExternalAssetOwner(),
          service,
          snack,
        );
        component.ngOnInit();
      }
      spyOn(component, 'reload');
    });
    it('dismissal makes no command and no reload', () => {
      run();
      confirmation.next(undefined);
      expect(service.loanActionButtons).not.toHaveBeenCalled();
      expect(service.executeExternalAssetOwnerTransferCommand).not.toHaveBeenCalled();
      expect(component.reload).not.toHaveBeenCalled();
    });
    it('reports success and prevents double financial requests', () => {
      run();
      confirm();
      confirm();
      const called =
        action === 'recovery' ? service.loanActionButtons : service.executeExternalAssetOwnerTransferCommand;
      expect(called).toHaveBeenCalledTimes(1);
      response.next({ resourceId: 42 });
      expect(snack.open).toHaveBeenCalled();
      expect(component.reload).toHaveBeenCalledTimes(1);
    });
    it('reports an approval queue without falsely confirming completion', () => {
      run();
      confirm();
      response.next({ resourceId: 42, rollbackTransaction: true });
      expect(snack.open.calls.mostRecent().args[0]).toContain('submitted for approval');
    });
    it('shows a contextual error without navigating away', () => {
      run();
      confirm();
      response.error({ status: 400 });
      expect(component.actionError).toContain('Loans /');
      expect(component.reload).not.toHaveBeenCalled();
    });
  });
}

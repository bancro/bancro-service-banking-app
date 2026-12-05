import { of, Subject } from 'rxjs';
import { LoanAccountActionsComponent } from './loan-account-actions.component';

describe('Loan action popup routing', () => {
  let component: LoanAccountActionsComponent;
  let dialog: any;
  let ref: any;
  let router: any;
  let closed: Subject<void>;
  function create(action: string) {
    closed = new Subject<void>();
    ref = { afterClosed: () => closed, close: jasmine.createSpy('close'), disableClose: false };
    dialog = { open: jasmine.createSpy('open').and.returnValue(ref) };
    router = { navigate: jasmine.createSpy('navigate') };
    const route: any = {
      snapshot: { params: { loanId: '26' } },
      params: of({ action }),
      data: of({ actionButtonData: { amount: 150 } }),
    };
    component = new LoanAccountActionsComponent(route, router, dialog, {} as any);
    component.actionDialog = {} as any;
    component.ngAfterViewInit();
  }
  afterEach(() => component.ngOnDestroy());
  ['Make Repayment', 'Add Collateral', 'Reschedule'].forEach((action) => {
    it('opens ' + action + ' in a labelled responsive dialog', () => {
      create(action);
      expect(dialog.open).toHaveBeenCalledTimes(1);
      expect(dialog.open.calls.mostRecent().args[1]).toEqual(
        jasmine.objectContaining({
          maxWidth: 'calc(100vw - 32px)',
          panelClass: 'bancro-loan-action-dialog',
          ariaLabelledBy: 'loan-action-dialog-title',
        }),
      );
      expect(component.actionButtonData.amount).toBe(150);
    });
  });
  it('returns a dismissed popup to the account', () => {
    create('Make Repayment');
    closed.next();
    expect(router.navigate.calls.mostRecent().args[0]).toEqual(['../../general']);
  });
  it('blocks dismissal during submission and releases it after failure', () => {
    create('Make Repayment');
    component.setSaving(true);
    component.closeDialog();
    expect(ref.disableClose).toBe(true);
    expect(ref.close).not.toHaveBeenCalled();
    component.setSaving(false);
    component.closeDialog();
    expect(ref.disableClose).toBe(false);
    expect(ref.close).toHaveBeenCalled();
  });
  it('does not override navigation after a successful action', () => {
    create('Make Repayment');
    component.ngOnDestroy();
    closed.next();
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('keeps unrelated loan actions on their existing route', () => {
    create('Approve');
    expect(dialog.open).not.toHaveBeenCalled();
    expect(component.actions.Approve).toBe(true);
  });
});

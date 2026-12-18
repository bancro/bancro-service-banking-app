import { BehaviorSubject, Subject, of } from 'rxjs';
import { fakeAsync, tick } from '@angular/core/testing';
import { ViewGlAccountComponent } from './view-gl-account.component';
describe('Native GL account details', () => {
  let component: ViewGlAccountComponent;
  let route: BehaviorSubject<any>;
  let response: Subject<any>;
  let service: any;
  let router: any;
  let dialog: any;
  let ref: any;
  let grants: string[];
  beforeEach(() => {
    route = new BehaviorSubject({
      glAccountAndChartOfAccountsTemplate: {
        id: 88,
        name: 'Local ledger',
        glCode: 'QA88',
        disabled: false,
        type: { id: 1 },
        usage: { id: 1 },
      },
    });
    response = new Subject();
    grants = ['ALL_FUNCTIONS'];
    router = { navigate: jasmine.createSpy() };
    service = {
      updateGlAccount: jasmine.createSpy().and.returnValue(response),
      deleteGlAccount: jasmine.createSpy().and.returnValue(response),
      getGlAccount: jasmine.createSpy().and.returnValue(of({ id: 88, name: 'Local ledger', disabled: true })),
    };
    ref = { close: jasmine.createSpy(), disableClose: false };
    dialog = { open: jasmine.createSpy().and.returnValue(ref) };
    component = new ViewGlAccountComponent(service, { data: route } as any, router, dialog, {
      getCredentials: () => ({ permissions: grants }),
    } as any);
  });
  afterEach(() => component.ngOnDestroy());
  it('opens confirmations without mutating, and Cancel is safe', () => {
    component.changeGlAccountState();
    expect(dialog.open).toHaveBeenCalled();
    component.cancel();
    expect(ref.close).toHaveBeenCalled();
    expect(service.updateGlAccount).not.toHaveBeenCalled();
    component.deleteGlAccount();
    component.cancel();
    expect(service.deleteGlAccount).not.toHaveBeenCalled();
  });
  it('sends one state update and reloads the authoritative saved state', () => {
    component.changeGlAccountState();
    component.confirm();
    component.confirm();
    expect(service.updateGlAccount).toHaveBeenCalledTimes(1);
    expect(service.updateGlAccount).toHaveBeenCalledWith(88, { disabled: true });
    expect(component.glAccount.disabled).toBe(false);
    response.next({ resourceId: 88, changes: {} });
    response.complete();
    expect(service.getGlAccount).toHaveBeenCalledWith(88, true);
    expect(component.glAccount.disabled).toBe(true);
    expect(component.pending).toBe(false);
  });
  it('does not change saved state for queued approvals', () => {
    component.changeGlAccountState();
    component.confirm();
    response.next({ commandId: 1 });
    response.complete();
    expect(component.notice).toContain('approval');
    expect(component.glAccount.disabled).toBe(false);
    expect(service.getGlAccount).not.toHaveBeenCalled();
  });
  it('requires DELETE permission again when confirming', () => {
    component.deleteGlAccount();
    grants = ['UPDATE_GLACCOUNT'];
    component.confirm();
    expect(service.deleteGlAccount).not.toHaveBeenCalled();
    grants = ['DELETE_GLACCOUNT'];
    component.confirm();
    response.next({ resourceId: 88 });
    response.complete();
    expect(router.navigate).toHaveBeenCalledWith(['/accounting/chart-of-accounts']);
  });
  it('retains status after failure and allows dismissal', () => {
    component.changeGlAccountState();
    component.confirm();
    response.error({ status: 409 });
    expect(component.glAccount.disabled).toBe(false);
    expect(component.error).toContain('could not');
    expect(component.pending).toBe(false);
    expect(ref.disableClose).toBe(false);
    component.cancel();
    expect(ref.close).toHaveBeenCalled();
  });
  it('cleans up requests on route reuse', () => {
    component.changeGlAccountState();
    component.confirm();
    route.next({ glAccountAndChartOfAccountsTemplate: { id: 89, name: 'Next ledger' } });
    expect(response.observers.length).toBe(0);
    expect(component.glAccount.id).toBe(89);
    expect(component.pending).toBe(false);
  });
  it('times out without assuming an account state change', fakeAsync(() => {
    component.changeGlAccountState();
    component.confirm();
    tick(30001);
    expect(component.pending).toBe(false);
    expect(component.glAccount.disabled).toBe(false);
  }));
});

import { BehaviorSubject, Subject } from 'rxjs';
import { fakeAsync, tick } from '@angular/core/testing';
import { ViewRuleComponent } from './view-rule.component';
describe('Native accounting rule details', () => {
  let component: ViewRuleComponent;
  let response: Subject<any>;
  let route: BehaviorSubject<any>;
  let service: any;
  let router: any;
  let dialog: any;
  let ref: any;
  let grants: string[];
  beforeEach(() => {
    response = new Subject();
    route = new BehaviorSubject({ accountingRule: { id: 22, name: 'Local rule' } });
    grants = ['ALL_FUNCTIONS'];
    service = { deleteAccountingRule: jasmine.createSpy().and.returnValue(response) };
    router = { navigate: jasmine.createSpy() };
    ref = { close: jasmine.createSpy(), disableClose: false };
    dialog = { open: jasmine.createSpy().and.returnValue(ref) };
    component = new ViewRuleComponent(service, { data: route } as any, router, dialog, {
      getCredentials: () => ({ permissions: grants }),
    } as any);
  });
  afterEach(() => component.ngOnDestroy());
  it('Cancel closes the named confirmation without deleting', () => {
    component.deleteAccountingRule();
    component.cancel();
    expect(dialog.open).toHaveBeenCalled();
    expect(ref.close).toHaveBeenCalled();
    expect(service.deleteAccountingRule).not.toHaveBeenCalled();
  });
  it('rechecks permission and sends only one owned rule ID', () => {
    component.deleteAccountingRule();
    grants = [];
    component.confirm();
    expect(service.deleteAccountingRule).not.toHaveBeenCalled();
    grants = ['DELETE_ACCOUNTINGRULE'];
    component.confirm();
    component.confirm();
    expect(service.deleteAccountingRule).toHaveBeenCalledTimes(1);
    expect(service.deleteAccountingRule).toHaveBeenCalledWith(22);
    response.next({ resourceId: 22 });
    response.complete();
    expect(router.navigate).toHaveBeenCalledWith(['/accounting/accounting-rules']);
  });
  it('does not navigate for pending approval and preserves the saved rule', () => {
    component.deleteAccountingRule();
    component.confirm();
    response.next({ commandId: 5 });
    response.complete();
    expect(component.notice).toContain('approval');
    expect(component.accountingRule.id).toBe(22);
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('recovers from errors and cancels in-flight work on route reuse', () => {
    component.deleteAccountingRule();
    component.confirm();
    response.error({ status: 409 });
    expect(component.pending).toBe(false);
    expect(component.error).toContain('could not');
    expect(ref.disableClose).toBe(false);
    route.next({ accountingRule: { id: 23, name: 'Next' } });
    expect(component.error).toBe('');
    expect(component.accountingRule.id).toBe(23);
  });
  it('releases timed-out requests without reporting deletion', fakeAsync(() => {
    component.deleteAccountingRule();
    component.confirm();
    tick(30001);
    expect(component.pending).toBe(false);
    expect(router.navigate).not.toHaveBeenCalled();
  }));
});

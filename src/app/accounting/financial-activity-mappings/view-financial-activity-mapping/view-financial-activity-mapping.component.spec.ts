import { BehaviorSubject, Subject } from 'rxjs';
import { fakeAsync, tick } from '@angular/core/testing';
import { ViewFinancialActivityMappingComponent } from './view-financial-activity-mapping.component';
describe('Native activity mapping details', () => {
  let component: ViewFinancialActivityMappingComponent;
  let response: Subject<any>;
  let route: BehaviorSubject<any>;
  let service: any;
  let router: any;
  let dialog: any;
  let ref: any;
  let grants: string[];
  beforeEach(() => {
    response = new Subject();
    route = new BehaviorSubject({ financialActivityAccount: { id: 22, name: 'Local rule' } });
    grants = ['ALL_FUNCTIONS'];
    service = { deleteFinancialActivityAccount: jasmine.createSpy().and.returnValue(response) };
    router = { navigate: jasmine.createSpy() };
    ref = { close: jasmine.createSpy(), disableClose: false };
    dialog = { open: jasmine.createSpy().and.returnValue(ref) };
    component = new ViewFinancialActivityMappingComponent(service, { data: route } as any, router, dialog, {
      getCredentials: () => ({ permissions: grants }),
    } as any);
  });
  afterEach(() => component.ngOnDestroy());
  it('Cancel closes the named confirmation without deleting', () => {
    component.deleteFinancialActivityAccount();
    component.cancel();
    expect(dialog.open).toHaveBeenCalled();
    expect(ref.close).toHaveBeenCalled();
    expect(service.deleteFinancialActivityAccount).not.toHaveBeenCalled();
  });
  it('rechecks permission and sends only one owned rule ID', () => {
    component.deleteFinancialActivityAccount();
    grants = [];
    component.confirm();
    expect(service.deleteFinancialActivityAccount).not.toHaveBeenCalled();
    grants = ['DELETE_FINANCIALACTIVITYACCOUNT'];
    component.confirm();
    component.confirm();
    expect(service.deleteFinancialActivityAccount).toHaveBeenCalledTimes(1);
    expect(service.deleteFinancialActivityAccount).toHaveBeenCalledWith(22);
    response.next({ resourceId: 22 });
    response.complete();
    expect(router.navigate).toHaveBeenCalledWith(['/accounting/financial-activity-mappings']);
  });
  it('does not navigate for pending approval and preserves the saved rule', () => {
    component.deleteFinancialActivityAccount();
    component.confirm();
    response.next({ commandId: 5 });
    response.complete();
    expect(component.notice).toContain('approval');
    expect(component.financialActivityAccount.id).toBe(22);
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('recovers from errors and cancels in-flight work on route reuse', () => {
    component.deleteFinancialActivityAccount();
    component.confirm();
    response.error({ status: 409 });
    expect(component.pending).toBe(false);
    expect(component.error).toContain('could not');
    expect(ref.disableClose).toBe(false);
    route.next({ financialActivityAccount: { id: 23, name: 'Next' } });
    expect(component.error).toBe('');
    expect(component.financialActivityAccount.id).toBe(23);
  });
  it('releases timed-out requests without reporting deletion', fakeAsync(() => {
    component.deleteFinancialActivityAccount();
    component.confirm();
    tick(30001);
    expect(component.pending).toBe(false);
    expect(router.navigate).not.toHaveBeenCalled();
  }));
});

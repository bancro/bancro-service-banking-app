import { BehaviorSubject, Subject } from 'rxjs';
import { fakeAsync, tick } from '@angular/core/testing';
import { ViewClosureComponent } from './view-closure.component';
describe('Native closing entry details', () => {
  let component: ViewClosureComponent;
  let response: Subject<any>;
  let route: BehaviorSubject<any>;
  let service: any;
  let router: any;
  let dialog: any;
  let ref: any;
  let grants: string[];
  beforeEach(() => {
    response = new Subject();
    route = new BehaviorSubject({ glAccountClosure: { id: 22, name: 'Local closure' } });
    grants = ['ALL_FUNCTIONS'];
    service = { deleteAccountingClosure: jasmine.createSpy().and.returnValue(response) };
    router = { navigate: jasmine.createSpy() };
    ref = { close: jasmine.createSpy(), disableClose: false };
    dialog = { open: jasmine.createSpy().and.returnValue(ref) };
    component = new ViewClosureComponent(service, { data: route } as any, router, dialog, {
      getCredentials: () => ({ permissions: grants }),
    } as any);
  });
  afterEach(() => component.ngOnDestroy());
  it('Cancel closes the named confirmation without deleting', () => {
    component.deleteAccountingClosure();
    component.cancel();
    expect(dialog.open).toHaveBeenCalled();
    expect(ref.close).toHaveBeenCalled();
    expect(service.deleteAccountingClosure).not.toHaveBeenCalled();
  });
  it('rechecks permission and sends only one owned closure ID', () => {
    component.deleteAccountingClosure();
    grants = [];
    component.confirm();
    expect(service.deleteAccountingClosure).not.toHaveBeenCalled();
    grants = ['DELETE_GLCLOSURE'];
    component.confirm();
    component.confirm();
    expect(service.deleteAccountingClosure).toHaveBeenCalledTimes(1);
    expect(service.deleteAccountingClosure).toHaveBeenCalledWith(22);
    response.next({ resourceId: 22 });
    response.complete();
    expect(router.navigate).toHaveBeenCalledWith(['/accounting/closing-entries']);
  });
  it('does not navigate for pending approval and preserves the saved closure', () => {
    component.deleteAccountingClosure();
    component.confirm();
    response.next({ commandId: 5 });
    response.complete();
    expect(component.notice).toContain('approval');
    expect(component.glAccountClosure.id).toBe(22);
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('recovers from errors and cancels in-flight work on route reuse', () => {
    component.deleteAccountingClosure();
    component.confirm();
    response.error({ status: 409 });
    expect(component.pending).toBe(false);
    expect(component.error).toContain('could not');
    expect(ref.disableClose).toBe(false);
    route.next({ glAccountClosure: { id: 23, name: 'Next' } });
    expect(component.error).toBe('');
    expect(component.glAccountClosure.id).toBe(23);
  });
  it('releases timed-out requests without reporting deletion', fakeAsync(() => {
    component.deleteAccountingClosure();
    component.confirm();
    tick(30001);
    expect(component.pending).toBe(false);
    expect(router.navigate).not.toHaveBeenCalled();
  }));
});

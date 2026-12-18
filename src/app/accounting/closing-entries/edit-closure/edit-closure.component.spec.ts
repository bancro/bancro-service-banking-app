import { UntypedFormBuilder } from '@angular/forms';
import { BehaviorSubject, Subject } from 'rxjs';
import { fakeAsync, tick } from '@angular/core/testing';
import { EditClosureComponent } from './edit-closure.component';
describe('Native edit closing entry', () => {
  let component: EditClosureComponent;
  let route: BehaviorSubject<any>;
  let response: Subject<any>;
  let service: any;
  let router: any;
  let grants: string[];
  beforeEach(() => {
    route = new BehaviorSubject({
      offices: [{ id: 3, name: 'Test office' }],
      glAccountClosure: {
        id: 12,
        officeId: 3,
        officeName: 'Test office',
        closingDate: [2026, 12, 3],
        comments: 'Original',
      },
    });
    response = new Subject();
    grants = ['ALL_FUNCTIONS'];
    router = { navigate: jasmine.createSpy() };
    service = { updateAccountingClosure: jasmine.createSpy().and.returnValue(response) };
    component = new EditClosureComponent(
      new UntypedFormBuilder(),
      service,
      { data: route } as any,
      router,
      { getCredentials: () => ({ permissions: grants }) } as any,
      { businessDate: new Date(2026, 11, 7), language: { code: 'en' } } as any,
    );
  });
  afterEach(() => component.ngOnDestroy());
  function fill() {
    component.accountingClosureForm.patchValue({ comments: 'Updated notes' });
    component.accountingClosureForm.markAsDirty();
  }
  it('preserves calendar dates and saved notes', () => {
    expect(component.date([2026, 12, 3])).toBe('2026-12-03');
    expect(component.accountingClosureForm.value.comments).toBe('Original');
  });
  it('rejects overlong notes before sending', () => {
    fill();
    component.accountingClosureForm.get('comments').setValue('x'.repeat(501));
    component.submit();
    expect(service.updateAccountingClosure).not.toHaveBeenCalled();
  });
  it('sends one valid request and waits for confirmation', () => {
    fill();
    component.submit();
    component.submit();
    expect(service.updateAccountingClosure).toHaveBeenCalledTimes(1);
    expect(service.updateAccountingClosure.calls.mostRecent().args[1]).toEqual({ comments: 'Updated notes' });
    response.next({ resourceId: 12 });
    response.complete();
    expect(router.navigate).toHaveBeenCalledWith(['/accounting/closing-entries/view', 12]);
  });
  it('retains queued approval without claiming a saved closure', () => {
    fill();
    component.submit();
    response.next({ commandId: 1 });
    response.complete();
    expect(component.notice).toContain('approval');
    expect(router.navigate).not.toHaveBeenCalled();
    component.submit();
    expect(service.updateAccountingClosure).toHaveBeenCalledTimes(1);
  });
  it('retains entered values after API rejection', () => {
    fill();
    component.submit();
    response.error({ status: 409 });
    expect(component.pending).toBe(false);
    expect(component.error).toContain('could not');
    expect(component.accountingClosureForm.value.comments).toBe('Updated notes');
  });
  it('checks permission and Cancel never submits', () => {
    fill();
    grants = [];
    component.submit();
    component.cancel();
    expect(service.updateAccountingClosure).not.toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalled();
  });
  it('releases timeout without navigation', fakeAsync(() => {
    fill();
    component.submit();
    tick(30001);
    expect(component.pending).toBe(false);
    expect(component.error).toContain('could not');
    expect(router.navigate).not.toHaveBeenCalled();
  }));
  it('cancels requests when route data changes', () => {
    fill();
    component.submit();
    route.next({ offices: [], glAccountClosure: { id: 13, comments: 'Next' } });
    response.next({ resourceId: 12 });
    expect(router.navigate).not.toHaveBeenCalled();
    expect(component.accountingClosureForm.value.comments).toBe('Next');
  });
  it('rejects unchanged saves and can clear notes', () => {
    component.submit();
    expect(service.updateAccountingClosure).not.toHaveBeenCalled();
    component.accountingClosureForm.get('comments').setValue('');
    component.submit();
    expect(service.updateAccountingClosure).toHaveBeenCalledWith(12, { comments: '' });
  });
  it('cannot submit without a resolved record', () => {
    route.next({});
    fill();
    component.submit();
    expect(service.updateAccountingClosure).not.toHaveBeenCalled();
  });
});

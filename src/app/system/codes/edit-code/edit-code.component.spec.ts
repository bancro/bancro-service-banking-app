import { UntypedFormBuilder } from '@angular/forms';
import { BehaviorSubject, Subject } from 'rxjs';
import { fakeAsync, tick } from '@angular/core/testing';
import { EditCodeComponent } from './edit-code.component';
describe('Native edit code form', () => {
  let component: EditCodeComponent;
  let route: BehaviorSubject<any>;
  let service: any;
  let router: any;
  let response: Subject<any>;
  let grants: string[];
  beforeEach(() => {
    route = new BehaviorSubject({ code: { id: 52, name: 'Local code', systemDefined: false } });
    response = new Subject();
    grants = ['ALL_FUNCTIONS'];
    service = {
      createCode: jasmine.createSpy().and.returnValue(response),
      updateCode: jasmine.createSpy().and.returnValue(response),
    };
    router = { navigate: jasmine.createSpy() };
    component = new EditCodeComponent(new UntypedFormBuilder(), service, { data: route } as any, router, {
      getCredentials: () => ({ permissions: grants }),
    } as any);
    component.ngOnInit();
  });
  afterEach(() => component.ngOnDestroy());
  function fill(name: string = 'Local updated code') {
    component.codeForm.get('name').setValue(name);
    component.codeForm.markAsDirty();
  }
  it('rejects blank and oversized names', () => {
    fill('   ');
    component.submit();
    expect(component.codeForm.invalid).toBe(true);
    fill('x'.repeat(101));
    component.submit();
    expect(component.codeForm.invalid).toBe(true);
    expect(service.updateCode).not.toHaveBeenCalled();
  });
  it('sends one trimmed name and opens the saved code', () => {
    fill(' Local updated code ');
    component.submit();
    component.submit();
    expect(service.updateCode).toHaveBeenCalledTimes(1);
    expect(service.updateCode).toHaveBeenCalledWith({ name: 'Local updated code' }, 52);
    response.next({ resourceId: 52 });
    response.complete();
    expect(router.navigate).toHaveBeenCalledWith(['/system/codes', 52]);
    expect(component.pending).toBe(false);
  });
  it('keeps queued approval visible instead of navigating to an undefined ID', () => {
    fill();
    component.submit();
    response.next({ commandId: 10 });
    response.complete();
    expect(router.navigate).not.toHaveBeenCalled();
    expect(component.notice).toContain('approval');
    component.submit();
    expect(service.updateCode).toHaveBeenCalledTimes(1);
  });
  it('preserves entered names on errors and Cancel does not submit', () => {
    fill();
    component.submit();
    response.error({ status: 409 });
    expect(component.pending).toBe(false);
    expect(component.error).toContain('input is retained');
    expect(component.codeForm.value.name).toBe('Local updated code');
    component.cancel();
    expect(router.navigate).toHaveBeenCalledWith(['/system/codes', 52]);
  });
  it('guards permission and pending navigation', () => {
    grants = [];
    fill();
    component.submit();
    expect(service.updateCode).not.toHaveBeenCalled();
    grants = ['ALL_FUNCTIONS'];
    component.submit();
    component.cancel();
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('releases stalled requests and unsubscribes on destruction', fakeAsync(() => {
    fill();
    component.submit();
    tick(30001);
    expect(component.pending).toBe(false);
    expect(component.error).toContain('could not be saved');
    component.submit();
    expect(response.observers.length).toBe(1);
    component.ngOnDestroy();
    expect(response.observers.length).toBe(0);
  }));
  it('keeps system-defined codes immutable and handles route reuse', () => {
    route.next({ code: { id: 1, name: 'System code', systemDefined: true } });
    fill();
    component.submit();
    expect(component.canSave).toBe(false);
    expect(service.updateCode).not.toHaveBeenCalled();
    route.next({ code: { id: 53, name: 'Another code', systemDefined: false } });
    expect(component.codeForm.value.name).toBe('Another code');
    expect(component.codeForm.pristine).toBe(true);
  });
});

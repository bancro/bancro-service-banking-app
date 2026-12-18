import { UntypedFormBuilder } from '@angular/forms';
import { BehaviorSubject, Subject } from 'rxjs';
import { fakeAsync, tick } from '@angular/core/testing';
import { CreateCodeComponent } from './create-code.component';
describe('Native create code form', () => {
  let component: CreateCodeComponent;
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
    component = new CreateCodeComponent(
      new UntypedFormBuilder(),
      service,
      { data: route } as any,
      router,
      { getCredentials: () => ({ permissions: grants }) } as any,
      {} as any,
      { open: jasmine.createSpy() } as any,
    );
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
    expect(service.createCode).not.toHaveBeenCalled();
  });
  it('sends one trimmed name and opens the saved code', () => {
    fill(' Local updated code ');
    component.submit();
    component.submit();
    expect(service.createCode).toHaveBeenCalledTimes(1);
    expect(service.createCode).toHaveBeenCalledWith({ name: 'Local updated code' });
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
    expect(service.createCode).toHaveBeenCalledTimes(1);
  });
  it('preserves entered names on errors and Cancel does not submit', () => {
    fill();
    component.submit();
    response.error({ status: 409 });
    expect(component.pending).toBe(false);
    expect(component.error).toContain('input is retained');
    expect(component.codeForm.value.name).toBe('Local updated code');
    component.cancel();
    expect(router.navigate).toHaveBeenCalledWith(['/system/codes']);
  });
  it('guards permission and pending navigation', () => {
    grants = [];
    fill();
    component.submit();
    expect(service.createCode).not.toHaveBeenCalled();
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
});

import { fakeAsync, tick } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { CobWorkflowComponent } from './cob-workflow.component';

describe('COB polling lifecycle', () => {
  let component: CobWorkflowComponent;
  let service: any;
  beforeEach(() => {
    service = {
      getCOBCatchUpStatus: jasmine.createSpy().and.returnValue(of({ isCatchUpRunning: false })),
      runCOBCatchUp: jasmine.createSpy().and.returnValue(of({})),
    };
    component = new CobWorkflowComponent(service);
  });
  it('has one polling loop and stops all future calls when the tab is destroyed', fakeAsync(() => {
    component.ngOnInit();
    expect(service.getCOBCatchUpStatus).toHaveBeenCalledTimes(1);
    tick(30000);
    expect(service.getCOBCatchUpStatus).toHaveBeenCalledTimes(2);
    tick(30000);
    expect(service.getCOBCatchUpStatus).toHaveBeenCalledTimes(3);
    component.ngOnDestroy();
    tick(90000);
    expect(service.getCOBCatchUpStatus).toHaveBeenCalledTimes(3);
  }));
  it('cancels in-flight requests without creating another timer after destruction', fakeAsync(() => {
    const status = new Subject();
    service.getCOBCatchUpStatus.and.returnValue(status);
    component.ngOnInit();
    component.ngOnDestroy();
    status.next({ isCatchUpRunning: false });
    tick(60000);
    expect(status.observers.length).toBe(0);
    expect(service.getCOBCatchUpStatus).toHaveBeenCalledTimes(1);
  }));
  it('does not overlap status requests', fakeAsync(() => {
    const status = new Subject();
    service.getCOBCatchUpStatus.and.returnValue(status);
    component.ngOnInit();
    component.getCOBCatchUpStatus();
    tick(60000);
    expect(service.getCOBCatchUpStatus).toHaveBeenCalledTimes(1);
    component.ngOnDestroy();
  }));
  it('stops polling on unsupported server mode and disables execution', fakeAsync(() => {
    service.getCOBCatchUpStatus.and.returnValue(
      throwError({ error: { userMessageGlobalisationCode: 'error.msg.invalid.instance.type' } }),
    );
    component.ngOnInit();
    tick(90000);
    component.runCatchUp();
    expect(service.getCOBCatchUpStatus).toHaveBeenCalledTimes(1);
    expect(service.runCOBCatchUp).not.toHaveBeenCalled();
    expect(component.statusKnown).toBe(false);
    expect(component.error).toContain('batch-processing server');
    component.ngOnDestroy();
  }));
  it('recovers on manual refresh and uses faster polling only when running', fakeAsync(() => {
    service.getCOBCatchUpStatus.and.returnValue(throwError(new Error('offline')));
    component.ngOnInit();
    service.getCOBCatchUpStatus.and.returnValue(of({ isCatchUpRunning: true }));
    component.getCOBCatchUpStatus();
    expect(component.error).toBe('');
    tick(5000);
    expect(service.getCOBCatchUpStatus).toHaveBeenCalledTimes(3);
    component.ngOnDestroy();
  }));
  it('blocks duplicate starts and requires confirmed status after a failed start', fakeAsync(() => {
    const start = new Subject();
    service.runCOBCatchUp.and.returnValue(start);
    component.ngOnInit();
    component.runCatchUp();
    component.runCatchUp();
    expect(service.runCOBCatchUp).toHaveBeenCalledTimes(1);
    start.error(new Error('offline'));
    component.runCatchUp();
    tick(30000);
    expect(service.runCOBCatchUp).toHaveBeenCalledTimes(1);
    expect(component.error).toContain('could not be confirmed');
    component.ngOnDestroy();
  }));
});

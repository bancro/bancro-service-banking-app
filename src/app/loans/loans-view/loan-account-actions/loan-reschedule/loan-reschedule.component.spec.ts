import { UntypedFormBuilder } from '@angular/forms';
import { Subject } from 'rxjs';
import { LoanRescheduleComponent } from './loan-reschedule.component';

describe('LoanRescheduleComponent submission', () => {
  let component: LoanRescheduleComponent;
  let api: any;
  let router: any;
  let request: Subject<any>;
  const day = new Date(2026, 11, 3);
  beforeEach(() => {
    request = new Subject<any>();
    api = { submitRescheduleData: jasmine.createSpy('submitRescheduleData').and.returnValue(request) };
    router = { navigate: jasmine.createSpy('navigate') };
    const route: any = { snapshot: { params: { loanId: '26' } } };
    const dates: any = { formatDate: jasmine.createSpy('formatDate').and.returnValue('03 December 2026') };
    const settings: any = { businessDate: day, dateFormat: 'dd MMMM yyyy', language: { code: 'en' } };
    component = new LoanRescheduleComponent(new UntypedFormBuilder(), api, route, router, dates, settings);
    component.dataObject = { rescheduleReasons: [{ id: 3, name: 'Term adjustment' }] };
    component.ngOnInit();
    component.rescheduleLoanForm.patchValue({ rescheduleFromDate: day, submittedOnDate: day, rescheduleReasonId: 3 });
  });
  afterEach(() => component.ngOnDestroy());
  it('blocks invalid submissions', () => {
    component.rescheduleLoanForm.reset();
    component.submit();
    expect(api.submitRescheduleData).not.toHaveBeenCalled();
  });
  it('sends one request while saving and returns to the correct account tab', () => {
    const busy: boolean[] = [];
    component.savingChange.subscribe((value) => busy.push(value));
    component.submit();
    component.submit();
    expect(api.submitRescheduleData).toHaveBeenCalledTimes(1);
    expect(component.isSubmitting).toBe(true);
    request.next({ resourceId: 8 });
    request.complete();
    expect(router.navigate.calls.mostRecent().args[0]).toEqual(['../../general']);
    expect(busy).toEqual([true, false]);
  });
  it('keeps entered values after an error and permits an explicit retry', () => {
    const original = { ...component.rescheduleLoanForm.value };
    component.submit();
    request.error({ status: 400 });
    expect(component.rescheduleLoanForm.value).toEqual(original);
    expect(component.isSubmitting).toBe(false);
    expect(component.submitError).toBeTruthy();
    expect(router.navigate).not.toHaveBeenCalled();
    api.submitRescheduleData.and.returnValue(new Subject<any>());
    component.submit();
    expect(api.submitRescheduleData).toHaveBeenCalledTimes(2);
  });
  it('releases its request when the view is destroyed', () => {
    component.submit();
    component.ngOnDestroy();
    expect(request.observers.length).toBe(0);
    expect(component.isSubmitting).toBe(false);
  });
});

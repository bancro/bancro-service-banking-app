import { UntypedFormBuilder } from '@angular/forms';
import { Subject } from 'rxjs';
import { MakeRepaymentComponent } from './make-repayment.component';

describe('MakeRepaymentComponent submission', () => {
  let component: MakeRepaymentComponent;
  let api: any;
  let router: any;
  let request: Subject<any>;
  const day = new Date(2026, 11, 3);
  beforeEach(() => {
    request = new Subject<any>();
    api = { submitLoanActionButton: jasmine.createSpy('submitLoanActionButton').and.returnValue(request) };
    router = { navigate: jasmine.createSpy('navigate') };
    const route: any = { snapshot: { params: { loanId: '26' } } };
    const dates: any = { formatDate: jasmine.createSpy('formatDate').and.returnValue('03 December 2026') };
    const settings: any = { businessDate: day, dateFormat: 'dd MMMM yyyy', language: { code: 'en' } };
    component = new MakeRepaymentComponent(new UntypedFormBuilder(), api, route, router, dates, settings);
    component.dataObject = { paymentTypeOptions: [], amount: 150, type: { code: 'loanTransactionType.repayment' } };
    component.ngOnInit();
    component.repaymentLoanForm.patchValue({ transactionAmount: 150, transactionDate: day });
  });
  afterEach(() => component.ngOnDestroy());
  it('blocks invalid submissions', () => {
    component.repaymentLoanForm.reset();
    component.submit();
    expect(api.submitLoanActionButton).not.toHaveBeenCalled();
  });
  it('sends one request while saving and returns to the correct account tab', () => {
    const busy: boolean[] = [];
    component.savingChange.subscribe((value) => busy.push(value));
    component.submit();
    component.submit();
    expect(api.submitLoanActionButton).toHaveBeenCalledTimes(1);
    expect(component.isSubmitting).toBe(true);
    request.next({ resourceId: 8 });
    request.complete();
    expect(router.navigate.calls.mostRecent().args[0]).toEqual(['../../transactions']);
    expect(busy).toEqual([true, false]);
  });
  it('keeps entered values after an error and permits an explicit retry', () => {
    const original = { ...component.repaymentLoanForm.value };
    component.submit();
    request.error({ status: 400 });
    expect(component.repaymentLoanForm.value).toEqual(original);
    expect(component.isSubmitting).toBe(false);
    expect(component.submitError).toBeTruthy();
    expect(router.navigate).not.toHaveBeenCalled();
    api.submitLoanActionButton.and.returnValue(new Subject<any>());
    component.submit();
    expect(api.submitLoanActionButton).toHaveBeenCalledTimes(2);
  });
  it('releases its request when the view is destroyed', () => {
    component.submit();
    component.ngOnDestroy();
    expect(request.observers.length).toBe(0);
    expect(component.isSubmitting).toBe(false);
  });
  it('preserves the repayment command and formats a copy of the date', () => {
    component.submit();
    const args = api.submitLoanActionButton.calls.mostRecent().args;
    expect(args[0]).toBe('26');
    expect(args[2]).toBe('repayment');
    expect(args[1].transactionDate).toBe('03 December 2026');
    expect(component.repaymentLoanForm.value.transactionDate).toBe(day);
  });
  it('includes optional payment details only while enabled', () => {
    component.addPaymentDetails();
    component.repaymentLoanForm.patchValue({ receiptNumber: 'R-26' });
    expect(component.repaymentLoanForm.value.receiptNumber).toBe('R-26');
    component.addPaymentDetails();
    expect(component.repaymentLoanForm.contains('receiptNumber')).toBe(false);
  });
});

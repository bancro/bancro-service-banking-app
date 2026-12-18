import { UntypedFormBuilder } from '@angular/forms';
import { Subject } from 'rxjs';
import { AddCollateralComponent } from './add-collateral.component';

describe('AddCollateralComponent submission', () => {
  let component: AddCollateralComponent;
  let api: any;
  let router: any;
  let request: Subject<any>;
  const day = new Date(2026, 11, 3);
  beforeEach(() => {
    request = new Subject<any>();
    api = { createLoanCollateral: jasmine.createSpy('createLoanCollateral').and.returnValue(request) };
    router = { navigate: jasmine.createSpy('navigate') };
    const route: any = { snapshot: { params: { loanId: '26' } } };
    const dates: any = { formatDate: jasmine.createSpy('formatDate').and.returnValue('03 December 2026') };
    const settings: any = { businessDate: day, dateFormat: 'dd MMMM yyyy', language: { code: 'en' } };
    component = new AddCollateralComponent(new UntypedFormBuilder(), router, route, api);
    component.dataObject = { allowedCollateralTypes: [{ id: 3, name: 'Property' }] };
    component.ngOnInit();
    component.collateralForm.patchValue({ collateralTypeId: 3, value: 150, description: 'Test collateral' });
  });
  afterEach(() => component.ngOnDestroy());
  it('blocks invalid submissions', () => {
    component.collateralForm.reset();
    component.submit();
    expect(api.createLoanCollateral).not.toHaveBeenCalled();
  });
  it('sends one request while saving and returns to the correct account tab', () => {
    const busy: boolean[] = [];
    component.savingChange.subscribe((value) => busy.push(value));
    component.submit();
    component.submit();
    expect(api.createLoanCollateral).toHaveBeenCalledTimes(1);
    expect(component.isSubmitting).toBe(true);
    request.next({ resourceId: 8 });
    request.complete();
    expect(router.navigate.calls.mostRecent().args[0]).toEqual(['../../loan-collateral']);
    expect(busy).toEqual([true, false]);
  });
  it('keeps entered values after an error and permits an explicit retry', () => {
    const original = { ...component.collateralForm.value };
    component.submit();
    request.error({ status: 400 });
    expect(component.collateralForm.value).toEqual(original);
    expect(component.isSubmitting).toBe(false);
    expect(component.submitError).toBeTruthy();
    expect(router.navigate).not.toHaveBeenCalled();
    api.createLoanCollateral.and.returnValue(new Subject<any>());
    component.submit();
    expect(api.createLoanCollateral).toHaveBeenCalledTimes(2);
  });
  it('releases its request when the view is destroyed', () => {
    component.submit();
    component.ngOnDestroy();
    expect(request.observers.length).toBe(0);
    expect(component.isSubmitting).toBe(false);
  });
});

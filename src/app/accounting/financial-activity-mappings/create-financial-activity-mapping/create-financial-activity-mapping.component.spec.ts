import { UntypedFormBuilder } from '@angular/forms';
import { BehaviorSubject, Subject } from 'rxjs';
import { fakeAsync, tick } from '@angular/core/testing';
import { CreateFinancialActivityMappingComponent } from './create-financial-activity-mapping.component';
describe('Native create activity mapping', () => {
  let component: CreateFinancialActivityMappingComponent;
  let route: BehaviorSubject<any>;
  let response: Subject<any>;
  let service: any;
  let router: any;
  let grants: string[];
  let template: any;
  beforeEach(() => {
    template = {
      id: 12,
      financialActivityData: { id: 101, name: 'cashAtMainVault' },
      glAccountData: { id: 7, name: 'Vault' },
      financialActivityOptions: [
        { id: 101, name: 'cashAtMainVault', mappedGLAccountType: 'ASSET' },
        { id: 200, name: 'liabilityTransfer', mappedGLAccountType: 'LIABILITY' },
        { id: 300, name: 'openingBalancesTransferContra', mappedGLAccountType: 'EQUITY' },
      ],
      glAccountOptions: {
        assetAccountOptions: [
          { id: 7, name: 'Vault' },
          { id: 9, name: 'Other vault' },
        ],
        liabilityAccountOptions: [{ id: 8, name: 'Liability' }],
        equityAccountOptions: [],
      },
    };
    route = new BehaviorSubject({ financialActivityAccountsTemplate: template });
    response = new Subject();
    grants = ['ALL_FUNCTIONS'];
    router = { navigate: jasmine.createSpy() };
    service = {
      createFinancialActivityAccount: jasmine.createSpy().and.returnValue(response),
      updateFinancialActivityAccount: jasmine.createSpy().and.returnValue(response),
    };
    component = new CreateFinancialActivityMappingComponent(
      new UntypedFormBuilder(),
      service,
      { data: route } as any,
      router,
      { getCredentials: () => ({ permissions: grants }) } as any,
    );
  });
  afterEach(() => component.ngOnDestroy());
  function fill() {
    component.financialActivityMappingForm.patchValue({ financialActivityId: 101, glAccountId: 9 });
    component.financialActivityMappingForm.markAsDirty();
  }
  it('requires both selections and rejects incompatible accounts', () => {
    component.financialActivityMappingForm.get('glAccountId').setValue(null);
    component.submit();
    expect(service.createFinancialActivityAccount).not.toHaveBeenCalled();
    fill();
    component.financialActivityMappingForm.get('glAccountId').setValue(8);
    component.submit();
    expect(component.error).toContain('compatible');
    expect(service.createFinancialActivityAccount).not.toHaveBeenCalled();
  });
  it('clears stale accounts when the required account type changes', () => {
    fill();
    component.financialActivityMappingForm.get('financialActivityId').setValue(200);
    expect(component.glAccountData.map((item) => item.id)).toEqual([8]);
    expect(component.financialActivityMappingForm.value.glAccountId).toBeNull();
    component.financialActivityMappingForm.get('financialActivityId').setValue(300);
    expect(component.glAccountData).toEqual([]);
    expect(component.financialActivityMappingForm.invalid).toBe(true);
  });
  it('sends one valid payload and opens the confirmed mapping', () => {
    fill();
    component.submit();
    component.submit();
    expect(service.createFinancialActivityAccount).toHaveBeenCalledTimes(1);
    expect(service.createFinancialActivityAccount.calls.mostRecent().args[0]).toEqual({
      financialActivityId: 101,
      glAccountId: 9,
    });
    response.next({ resourceId: 12 });
    response.complete();
    expect(router.navigate).toHaveBeenCalledWith(['/accounting/financial-activity-mappings/view', 12]);
  });
  it('retains queued approval without reporting a saved mapping', () => {
    fill();
    component.submit();
    response.next({ commandId: 2 });
    response.complete();
    expect(component.notice).toContain('approval');
    expect(router.navigate).not.toHaveBeenCalled();
    component.submit();
    expect(service.createFinancialActivityAccount).toHaveBeenCalledTimes(1);
  });
  it('retains selected values on errors and Cancel does not save', () => {
    fill();
    component.submit();
    response.error({ status: 409 });
    expect(component.pending).toBe(false);
    expect(component.error).toContain('retained');
    expect(component.financialActivityMappingForm.value.glAccountId).toBe(9);
    component.cancel();
    expect(service.createFinancialActivityAccount).toHaveBeenCalledTimes(1);
    expect(router.navigate).toHaveBeenCalled();
  });
  it('rechecks permission and blocks navigation while pending', () => {
    fill();
    grants = [];
    component.submit();
    expect(service.createFinancialActivityAccount).not.toHaveBeenCalled();
    grants = ['ALL_FUNCTIONS'];
    component.submit();
    component.cancel();
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('times out and cancels requests when a different route arrives', fakeAsync(() => {
    fill();
    component.submit();
    tick(30001);
    expect(component.pending).toBe(false);
    component.submit();
    expect(response.observers.length).toBe(1);
    route.next({ financialActivityAccountsTemplate: template });
    expect(response.observers.length).toBe(0);
    expect(component.pending).toBe(false);
  }));
  it('formats activity names for people', () => {
    expect(component.label('cashAtMainVault')).toBe('Cash At Main Vault');
  });
});

import { UntypedFormBuilder } from '@angular/forms';
import { BehaviorSubject, Subject } from 'rxjs';
import { fakeAsync, tick } from '@angular/core/testing';
import { convertToParamMap } from '@angular/router';
import { EditGlAccountComponent } from './edit-gl-account.component';
describe('Native edit GL account', () => {
  let component: EditGlAccountComponent;
  let route: BehaviorSubject<any>;
  let params: BehaviorSubject<any>;
  let template: any;
  let response: Subject<any>;
  let service: any;
  let router: any;
  let grants: string[];
  beforeEach(() => {
    template = {
      accountTypeOptions: [
        { id: 1, value: 'ASSET' },
        { id: 2, value: 'LIABILITY' },
      ],
      usageOptions: [
        { id: 1, value: 'DETAIL' },
        { id: 2, value: 'HEADER' },
      ],
      assetHeaderAccountOptions: [{ id: 7, name: 'Assets', glCode: 'A' }],
      liabilityHeaderAccountOptions: [{ id: 8, name: 'Liabilities' }],
      allowedAssetsTagOptions: [{ id: 3, name: 'Asset tag' }],
      allowedLiabilitiesTagOptions: [{ id: 4, name: 'Liability tag' }],
    };
    template = {
      id: 88,
      name: 'Local ledger',
      glCode: 'QA88',
      type: { id: 1, value: 'ASSET' },
      usage: { id: 1, value: 'DETAIL' },
      manualEntriesAllowed: true,
      description: 'Old description',
      ...template,
    };
    route = new BehaviorSubject({ glAccountAndChartOfAccountsTemplate: template });
    params = new BehaviorSubject(convertToParamMap({}));
    response = new Subject();
    grants = ['ALL_FUNCTIONS'];
    router = { navigate: jasmine.createSpy() };
    service = {
      createGlAccount: jasmine.createSpy().and.returnValue(response),
      updateGlAccount: jasmine.createSpy().and.returnValue(response),
    };
    component = new EditGlAccountComponent(
      new UntypedFormBuilder(),
      service,
      { data: route, queryParamMap: params } as any,
      router,
      { getCredentials: () => ({ permissions: grants }) } as any,
    );
  });
  afterEach(() => component.ngOnDestroy());
  function fill() {
    component.glAccountForm.patchValue({ manualEntriesAllowed: false });
    component.glAccountForm.markAsDirty();
  }
  it('rejects blank names, long codes and unavailable choices', () => {
    fill();
    component.glAccountForm.patchValue({ name: '  ' });
    component.submit();
    expect(service.updateGlAccount).not.toHaveBeenCalled();
    component.glAccountForm.patchValue({ name: 'Valid', glCode: 'x'.repeat(46) });
    component.submit();
    expect(service.updateGlAccount).not.toHaveBeenCalled();
    component.glAccountForm.patchValue({ glCode: 'QA', parentId: 999 });
    component.submit();
    expect(component.error).toContain('available options');
    expect(service.updateGlAccount).not.toHaveBeenCalled();
  });
  it('clears parent and tag when classification changes', () => {
    fill();
    component.glAccountForm.patchValue({ parentId: 7, tagId: 3 });
    component.glAccountForm.get('type').setValue(2);
    expect(component.glAccountForm.value.parentId).toBeNull();
    expect(component.glAccountForm.value.tagId).toBeNull();
    expect(component.parentData[0].id).toBe(8);
    expect(component.tagData[0].id).toBe(4);
  });
  it('prevents duplicate submission and opens only a confirmed resource', () => {
    fill();
    component.submit();
    component.submit();
    expect(service.updateGlAccount).toHaveBeenCalledTimes(1);
    response.next({ resourceId: 88 });
    response.complete();
    expect(router.navigate).toHaveBeenCalledWith(['/accounting/chart-of-accounts/gl-accounts/view', 88]);
    expect(component.pending).toBe(false);
  });
  it('retains approval-pending state without pretending it was saved', () => {
    fill();
    component.submit();
    response.next({ commandId: 9 });
    response.complete();
    expect(component.notice).toContain('approval');
    expect(router.navigate).not.toHaveBeenCalled();
    component.submit();
    expect(service.updateGlAccount).toHaveBeenCalledTimes(1);
  });
  it('retains form values after errors and Cancel never saves', () => {
    fill();
    component.submit();
    response.error({ status: 409 });
    expect(component.pending).toBe(false);
    expect(component.error).toContain('retained');
    expect(component.glAccountForm.value.name).toBe('Local ledger');
    component.cancel();
    expect(service.updateGlAccount).toHaveBeenCalledTimes(1);
    expect(router.navigate).toHaveBeenCalled();
  });
  it('rechecks permission and blocks Cancel while submitting', () => {
    fill();
    grants = [];
    component.submit();
    expect(service.updateGlAccount).not.toHaveBeenCalled();
    grants = ['ALL_FUNCTIONS'];
    component.submit();
    component.cancel();
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('releases a stalled request and unsubscribes on destruction', fakeAsync(() => {
    fill();
    component.submit();
    tick(30001);
    expect(component.pending).toBe(false);
    component.submit();
    expect(response.observers.length).toBe(1);
    component.ngOnDestroy();
    expect(response.observers.length).toBe(0);
  }));
  it('sends only changed fields and supports false and clearing optional description', () => {
    fill();
    component.glAccountForm.patchValue({ manualEntriesAllowed: false, description: '' });
    component.submit();
    expect(service.updateGlAccount).toHaveBeenCalledWith(88, { manualEntriesAllowed: false, description: null });
  });
  it('ignores pristine forms and resets when the route record changes', () => {
    component.submit();
    expect(service.updateGlAccount).not.toHaveBeenCalled();
    route.next({ glAccountAndChartOfAccountsTemplate: { ...template, id: 89, name: 'Other ledger' } });
    expect(component.glAccountForm.value.name).toBe('Other ledger');
    expect(component.glAccountForm.pristine).toBe(true);
  });
});

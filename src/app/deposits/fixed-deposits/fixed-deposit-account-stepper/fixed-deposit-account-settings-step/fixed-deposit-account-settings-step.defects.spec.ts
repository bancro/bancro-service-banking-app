import { UntypedFormBuilder } from '@angular/forms';
import { FixedDepositAccountSettingsStepComponent } from './fixed-deposit-account-settings-step.component';
import { FixedDepositAccountPreviewStepComponent } from '../fixed-deposit-account-preview-step/fixed-deposit-account-preview-step.component';

describe('Fixed deposit product defaults and funding preview', () => {
  let component: FixedDepositAccountSettingsStepComponent;
  beforeEach(() => {
    component = new FixedDepositAccountSettingsStepComponent(new UntypedFormBuilder(), {} as any);
    component.fixedDepositsAccountTemplate = { withHoldTax: false };
    component.fixedDepositsAccountProductTemplate = { withHoldTax: true, taxGroup: { id: 7, name: 'WHT' } };
  });
  it('uses product WHT for a new application and includes it in the submitted settings', () => {
    component.ngOnChanges();
    expect(component.fixedDepositAccountSettings.withHoldTax).toBe(true);
    expect(component.fixedDepositAccountSettingsForm.getRawValue().taxGroupId).toBe('WHT');
    expect(component.fixedDepositAccountSettings.taxGroupId).toBeUndefined();
  });
  it('preserves an existing account explicit tax choice when editing', () => {
    component.fixedDepositsAccountTemplate.id = 10;
    component.ngOnChanges();
    expect(component.fixedDepositAccountSettings.withHoldTax).toBe(false);
  });
  it('clears stale tax controls when switching products and restores the new product default', () => {
    component.ngOnChanges();
    component.fixedDepositsAccountProductTemplate = { withHoldTax: false };
    component.ngOnChanges();
    expect(component.fixedDepositAccountSettingsForm.get('taxGroupId')).toBeNull();
    expect(component.fixedDepositAccountSettings.withHoldTax).toBeUndefined();
    component.fixedDepositsAccountProductTemplate = { withHoldTax: true, taxGroup: { name: 'New WHT' } };
    component.ngOnChanges();
    expect(component.fixedDepositAccountSettings.withHoldTax).toBe(true);
    expect(component.fixedDepositAccountSettingsForm.getRawValue().taxGroupId).toBe('New WHT');
    component.fixedDepositAccountSettingsForm.get('withHoldTax').setValue(false);
    expect(component.fixedDepositAccountSettingsForm.get('taxGroupId')).toBeNull();
  });
  it('identifies the funding account separately from the investment in preview', () => {
    const preview = new FixedDepositAccountPreviewStepComponent();
    preview.fixedDepositAccountData = { linkAccountId: 552 };
    preview.fundingAccounts = [{ id: 552, accountNo: '00000552', productName: 'Savings', currency: { code: 'NGN' } }];
    expect(preview.fundingAccountLabel).toBe('00000552 · Savings · NGN');
    preview.fixedDepositAccountData.linkAccountId = 553;
    expect(preview.fundingAccountLabel).toBe('Account ID 553');
  });
});

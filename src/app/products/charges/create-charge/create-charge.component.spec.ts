import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Subject, throwError } from 'rxjs';
import { CreateChargeComponent } from './create-charge.component';
import { chargeFixture, chargeTemplate } from '../charge-form-test-fixture';

describe('Native charge creation', () => {
  let f: any;
  let c: CreateChargeComponent;
  let service: any;
  beforeEach(async () => {
    const setup = await chargeFixture(CreateChargeComponent, chargeTemplate());
    f = setup.fixture;
    c = setup.component;
    service = setup.service;
  });
  function valid(applies: number = 1, time: number = 1) {
    c.chargeForm.patchValue({ chargeAppliesTo: applies });
    c.chargeForm.patchValue({ chargeTimeType: time });
    c.chargeForm.patchValue({
      name: 'Synthetic charge',
      currencyCode: 'NGN',
      amount: '12.50',
      chargeCalculationType: 1,
      chargePaymentMode: 0,
    });
    f.detectChanges();
  }
  it('uses native controls, a clear title and icon buttons without Material form fields', () => {
    expect(f.nativeElement.querySelector('h1').textContent).toContain('Create a charge');
    expect(f.nativeElement.querySelector('mat-form-field')).toBeNull();
    expect(f.nativeElement.querySelectorAll('.bc-button mifosx-bancro-icon').length).toBe(3);
    expect(f.nativeElement.querySelectorAll('select').length).toBe(1);
  });
  for (const applies of [1, 2, 3, 4]) {
    it('renders the conditional fields for account type ' + applies, () => {
      valid(applies, applies === 4 ? 13 : 2);
      expect(!!c.chargeForm.get('chargePaymentMode')).toBe(applies === 1);
      expect(!!c.chargeForm.get('incomeAccountId')).toBe(applies === 3);
      expect(c.chargeForm.valid).toBe(true);
    });
  }
  it('clears incompatible collection and calculation values when the account type changes', () => {
    valid();
    c.chargeForm.patchValue({ chargeAppliesTo: 2 });
    expect(c.chargeForm.value.chargeTimeType).toBe('');
    expect(c.chargeForm.value.chargeCalculationType).toBe('');
    expect(c.chargeForm.get('chargePaymentMode')).toBeNull();
  });
  it('removes stale fee controls and requires monthly month/day and a bounded interval', () => {
    valid(2, 7);
    expect(c.chargeForm.invalid).toBe(true);
    c.chargeForm.patchValue({ feeOnMonthDay: '2000-12-03', feeInterval: 13 });
    expect(c.chargeForm.invalid).toBe(true);
    c.chargeForm.patchValue({ feeInterval: 1 });
    expect(c.chargeForm.valid).toBe(true);
    c.chargeForm.patchValue({ chargeTimeType: 11 });
    expect(c.chargeForm.get('feeOnMonthDay')).toBeNull();
  });
  it('adds and removes optional overdue repetition without sending hidden values', () => {
    valid(1, 9);
    c.chargeForm.get('addFeeFrequency').setValue(true);
    expect(c.chargeForm.invalid).toBe(true);
    c.chargeForm.patchValue({ feeFrequency: 0, feeInterval: 2 });
    expect(c.chargeForm.valid).toBe(true);
    c.chargeForm.get('addFeeFrequency').setValue(false);
    expect(c.chargeForm.get('feeFrequency')).toBeNull();
  });
  it('revalidates existing amounts immediately after a currency change or clearing', () => {
    valid();
    c.chargeForm.get('currencyCode').setValue('JPY');
    expect(c.chargeForm.get('amount').invalid).toBe(true);
    c.chargeForm.get('currencyCode').setValue('');
    expect(c.chargeForm.invalid).toBe(true);
  });
  it('rejects whitespace names, zero/negative amounts and reversed caps', () => {
    valid();
    c.chargeForm.patchValue({ name: '   ' });
    c.submit();
    expect(service.createCharge).not.toHaveBeenCalled();
    c.chargeForm.patchValue({ name: 'Valid', amount: 0 });
    expect(c.chargeForm.invalid).toBe(true);
    c.chargeForm.patchValue({ amount: -1 });
    expect(c.chargeForm.invalid).toBe(true);
    c.chargeForm.patchValue({ amount: 1, minCap: 10, maxCap: 5 });
    expect(c.capOrderInvalid).toBe(true);
    c.submit();
    expect(service.createCharge).not.toHaveBeenCalled();
  });
  it('filters incompatible share activation and tranche calculations', () => {
    valid(4, 13);
    expect(c.filteredChargeCalculationType().map((x: any) => x.id)).toEqual([1]);
    valid(1, 12);
    expect(c.filteredChargeCalculationType().map((x: any) => x.id)).toEqual([1, 5]);
  });
  it('preserves month/day and zero-valued payment mode in the outgoing payload', () => {
    valid(2, 6);
    c.chargeForm.patchValue({ feeOnMonthDay: '2000-02-29' });
    spyOn(TestBed.inject(Router), 'navigate').and.returnValue(Promise.resolve(true));
    c.submit();
    expect(service.createCharge.calls.mostRecent().args[0].feeOnMonthDay).toBe('29 Feb');
    expect(c.chargeForm.value.feeOnMonthDay).toBe('2000-02-29');
  });
  it('prevents duplicate saves while a request is pending', () => {
    valid();
    const pending = new Subject();
    service.createCharge.and.returnValue(pending);
    c.submit();
    c.submit();
    expect(service.createCharge.calls.count()).toBe(1);
    expect(service.createCharge.calls.mostRecent().args[0].chargePaymentMode).toBe(0);
  });
  it('keeps input and clear validation errors after a rejected save', () => {
    valid();
    service.createCharge.and.returnValue(
      throwError({ status: 400, error: { errors: [{ defaultUserMessage: 'Name already exists' }] } }),
    );
    c.submit();
    f.detectChanges();
    expect(c.chargeForm.value.name).toBe('Synthetic charge');
    expect(f.nativeElement.querySelector('[role=alert]').textContent).toContain('Name already exists');
    expect(c.saving).toBe(false);
  });
  it('locks retries when the save outcome is uncertain', () => {
    valid();
    service.createCharge.and.returnValue(throwError({ status: 0 }));
    c.submit();
    c.submit();
    expect(service.createCharge.calls.count()).toBe(1);
    expect(c.saveUncertain).toBe(true);
  });
});

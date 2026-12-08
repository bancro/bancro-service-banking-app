import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { EditChargeComponent } from './edit-charge.component';
import { chargeFixture, chargeTemplate } from '../charge-form-test-fixture';

describe('Native charge editing', () => {
  let data: any;
  beforeEach(() => {
    data = {
      ...chargeTemplate(),
      id: 90,
      name: 'Synthetic monthly fee',
      chargeAppliesTo: { id: 2, value: 'Savings' },
      currency: { code: 'NGN' },
      amount: 12.5,
      chargeTimeType: { id: 7 },
      chargeCalculationType: { id: 1 },
      feeOnMonthDay: [2, 29],
      feeInterval: 2,
      active: true,
      penalty: false,
      taxGroup: { id: 8 },
    };
  });
  it('restores monthly schedule and tax group without losing existing configuration', async () => {
    const { fixture, component: c, service } = await chargeFixture(EditChargeComponent, data);
    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('Edit charge');
    expect(c.chargeForm.get('chargeAppliesTo').disabled).toBe(true);
    expect(c.chargeForm.value.feeOnMonthDay).toBe('2000-02-29');
    expect(c.chargeForm.valid).toBe(true);
    spyOn(TestBed.inject(Router), 'navigate').and.returnValue(Promise.resolve(true));
    c.submit();
    expect(service.updateCharge.calls.mostRecent().args[0]).toBe('90');
    expect(service.updateCharge.calls.mostRecent().args[1]).toEqual(
      jasmine.objectContaining({ feeOnMonthDay: '29 Feb', feeInterval: 2, taxGroupId: 8 }),
    );
  });
  it('safely edits client charges with no linked income account or tax group', async () => {
    data = { ...data, chargeAppliesTo: { id: 3, value: 'Client' }, chargeTimeType: { id: 2 }, taxGroup: null };
    const { component: c, service } = await chargeFixture(EditChargeComponent, data);
    spyOn(TestBed.inject(Router), 'navigate').and.returnValue(Promise.resolve(true));
    c.submit();
    const payload = service.updateCharge.calls.mostRecent().args[1];
    expect(payload.incomeAccountId).toBeUndefined();
    expect(payload.taxGroupId).toBeUndefined();
  });
  it('does not navigate on a response identifying a different charge', async () => {
    const { component: c, service } = await chargeFixture(EditChargeComponent, data);
    const nav = spyOn(TestBed.inject(Router), 'navigate');
    service.updateCharge.and.returnValue(of({ resourceId: 91 }));
    c.submit();
    expect(c.saveUncertain).toBe(true);
    expect(nav).not.toHaveBeenCalled();
  });
  it('hides the save action for a reader without update permission', async () => {
    const { fixture } = await chargeFixture(EditChargeComponent, data, ['READ_CHARGE']);
    expect(fixture.nativeElement.querySelector('button[type=submit]')).toBeNull();
  });
});

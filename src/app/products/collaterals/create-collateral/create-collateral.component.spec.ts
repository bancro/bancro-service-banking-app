import { UntypedFormBuilder } from '@angular/forms';
import { of } from 'rxjs';
import { CreateCollateralComponent } from './create-collateral.component';
describe('CreateCollateralComponent validation and submission', () => {
  let component: CreateCollateralComponent;
  let service: any;
  beforeEach(() => {
    service = {
      createCollateral: jasmine.createSpy().and.returnValue(of({})),
      updateCollateral: jasmine.createSpy().and.returnValue(of({})),
    };
    const route: any = {
      data: of({
        collateralTemplate: {
          currencies: [],
          options: { qualityOptions: ['Good'], unitOptions: ['Unit'] },
        },
        collateral: {
          id: 7,
          name: 'Synthetic',
          quality: 'Good',
          unitType: 'Unit',
          basePrice: 100,
          pctToBase: 50,
          currency: 'NGN',
        },
      }),
    };
    const router: any = { navigate: jasmine.createSpy() };
    const settings: any = { language: { code: 'en' } };
    component = new CreateCollateralComponent(new UntypedFormBuilder(), service, route, router, settings);
    component.ngOnInit();
    component.collateralForm.patchValue({
      name: 'Synthetic',
      quality: 'Good',
      unitType: 'Unit',
      basePrice: 100,
      pctToBase: 50,
      currency: 'NGN',
    });
  });
  it('blocks invalid amounts before an API request', () => {
    for (const [field, value] of [
      ['basePrice', -1],
      ['basePrice', 0],
      ['basePrice', 100.001],
      ['pctToBase', 2009],
      ['pctToBase', -1],
      ['name', '   '],
    ]) {
      const control = component.collateralForm.get(field as string);
      const previous = control.value;
      control.setValue(value);
      component.submit();
      expect(control.invalid).toBe(true);
      expect(service.createCollateral).not.toHaveBeenCalled();
      expect(service.updateCollateral).not.toHaveBeenCalled();
      control.setValue(previous);
    }
  });
  it('rejects an unconfigured option', () => {
    component.collateralForm.patchValue({ quality: 'arbitrary' });
    component.submit();
    expect(component.collateralForm.get('quality').hasError('option')).toBe(true);
    expect(service.createCollateral).not.toHaveBeenCalled();
  });
  it('allows a valid zero percent collateral and preserves its amount', () => {
    component.collateralForm.patchValue({ pctToBase: 0, basePrice: 100.25 });
    component.submit();
    const calls = service.createCollateral.calls.mostRecent().args;
    const payload = calls[calls.length - 1];
    expect(payload.pctToBase).toBe(0);
    expect(payload.basePrice).toBe(100.25);
  });
});

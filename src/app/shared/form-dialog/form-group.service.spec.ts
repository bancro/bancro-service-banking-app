import { TestBed } from '@angular/core/testing';

import { InputBase } from './formfield/model/input-base';

import { FormGroupService } from './form-group.service';

describe('FormGroupService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('enforces the configured transaction maximum, including zero', () => {
    const service = new FormGroupService();
    for (const maximum of [0, 1000]) {
      const control = service.createFormGroup([new InputBase({ controlName: 'amount', max: maximum })]).get('amount');
      control.setValue(maximum);
      expect(control.valid).toBe(true);
      control.setValue(maximum + 1);
      expect(control.hasError('max')).toBe(true);
    }
  });

  it('should be created', () => {
    const service: FormGroupService = TestBed.inject(FormGroupService);
    expect(service).toBeTruthy();
  });
});

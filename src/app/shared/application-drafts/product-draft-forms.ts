import { AbstractControl, FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { DraftRestoreError } from './application-draft-forms';

/** Rebuild only the explicitly supported repeatable product rows; never deserialize controls or validators. */
function rowForm(step: any, name: string, value: any): FormGroup {
  const fieldMethods: { [name: string]: string } = {
    paymentChannelToFundSourceMappings: 'getPaymentFundSourceFormfields',
    feeToIncomeAccountMappings: 'getFeesIncomeFormfields',
    penaltyToIncomeAccountMappings: 'getPenaltyIncomeFormfields',
    principalVariationsForBorrowerCycle: 'getFormfields',
    numberOfRepaymentVariationsForBorrowerCycle: 'getFormfields',
    interestRateVariationsForBorrowerCycle: 'getFormfields',
    marketPricePeriods: 'getFormfields',
    chartSlabs: 'getSlabFormfields',
  };
  if (name === 'charts') {
    return step.createChartForm();
  }
  if (name === 'incentives') {
    const incentiveControls: any = {};
    ['amount', 'attributeName', 'attributeValue', 'conditionType', 'entityType', 'incentiveType'].forEach(
      (key) => (incentiveControls[key] = new FormControl(value[key] ?? null, Validators.required)),
    );
    return new FormGroup(incentiveControls);
  }
  const method = fieldMethods[name];
  if (!method || typeof step[method] !== 'function') {
    throw new DraftRestoreError(`Unsupported saved product rows: ${name}.`);
  }
  const fields = step[method](value);
  const controls: any = {};
  fields.forEach((field: any) => {
    const validators: any[] = field.required ? [Validators.required] : [];
    if (field.options?.data) {
      validators.push((c: AbstractControl) =>
        !c.value || field.options.data.some((o: any) => String(o[field.options.value]) === String(c.value))
          ? null
          : { unavailableOption: true },
      );
    }
    controls[field.controlName] = new FormControl(value[field.controlName] ?? null, validators);
  });
  if (name === 'chartSlabs') {
    controls.incentives = new FormArray([]);
  }
  return new FormGroup(controls);
}

function restoreTree(form: AbstractControl, values: any, step: any, name: string = '') {
  if (form instanceof FormArray) {
    form.clear();
    (values || []).forEach((value: any, index: number) => {
      const row = rowForm(step, name, value);
      form.push(row);
      if (name === 'charts') {
        step.setConditionalControls(index);
      }
      restoreTree(row, value, step);
    });
  } else if (form instanceof FormGroup) {
    // Scalars trigger existing conditional-control rules before arrays are reconstructed.
    Object.keys(values || {})
      .filter((key) => !(form.get(key) instanceof FormArray))
      .forEach((key) => {
        const control = form.get(key);
        if (control?.enabled) {
          restoreTree(control, values[key], step, key);
        }
      });
    Object.keys(values || {})
      .filter((key) => form.get(key) instanceof FormArray)
      .forEach((key) => restoreTree(form.get(key), values[key], step, key));
  } else if (form.enabled) {
    form.setValue(values);
  }
  form.markAsDirty();
  form.updateValueAndValidity();
}

export function captureProductDraft(steps: any[], host: any, stepIndex: number): { step: number; state: any } {
  const sections = steps.map((step) => {
    const forms: any = {};
    Object.keys(step)
      .filter((key) => step[key] instanceof FormGroup)
      .forEach((key) => (forms[key] = step[key].getRawValue()));
    return { forms, charges: step.chargesDataSource || [] };
  });
  return {
    step: stepIndex,
    state: {
      details: { sections },
      terms: {
        paymentAllocation: host.paymentAllocation || [],
        advancedPaymentAllocations: host.advancedPaymentAllocations || [],
        isAdvancedPaymentStrategy: !!host.isAdvancedPaymentStrategy,
      },
      charges: [],
      collateral: [],
      disbursements: [],
      datatables: {},
    },
  };
}
export function restoreProductDraft(steps: any[], host: any, state: any) {
  if (!Array.isArray(state?.details?.sections) || state.details.sections.length !== steps.length) {
    throw new DraftRestoreError('This draft does not match the product sections.');
  }
  // Check section compatibility before changing any of the current entries.
  steps.forEach((step, index) => {
    const saved = state.details.sections[index];
    if (!saved?.forms || !Array.isArray(saved.charges)) {
      throw new DraftRestoreError('The saved product section is incomplete.');
    }
    Object.keys(saved.forms).forEach((key) => {
      if (!(step[key] instanceof FormGroup)) {
        throw new DraftRestoreError(`Product section ${key} is no longer available.`);
      }
    });
  });
  steps.forEach((step, index) => {
    const saved = state.details.sections[index];
    Object.keys(saved.forms).forEach((key) => {
      if (!(step[key] instanceof FormGroup)) {
        throw new DraftRestoreError(`Product section ${key} is no longer available.`);
      }
      restoreTree(step[key], saved.forms[key], step);
    });
    if (Array.isArray(step.chargesDataSource)) {
      step.chargesDataSource = saved.charges;
      step.pristine = false;
    }
  });
  if ('paymentAllocation' in host) {
    host.paymentAllocation = state.terms.paymentAllocation;
    host.advancedPaymentAllocations = state.terms.advancedPaymentAllocations;
    host.isAdvancedPaymentStrategy = state.terms.isAdvancedPaymentStrategy;
    if ('paymentAllocationChanged' in host) {
      host.paymentAllocationChanged(true);
    }
  }
}

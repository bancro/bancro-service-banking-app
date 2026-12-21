import { AbstractControl, FormGroup } from '@angular/forms';
import { Observable } from 'rxjs';
import { take } from 'rxjs/operators';

export class DraftRestoreError extends Error {}

export function firstDraftValue<T>(source: Observable<T>): Promise<T> {
  return source.pipe(take(1)).toPromise();
}

/** Re-evaluate conditional controls, but keep restrictions from the current product template. */
export function restoreApplicationForm(form: FormGroup, values: any, silent: boolean = false) {
  Object.keys(values || {}).forEach((key) => {
    const control: AbstractControl = form.get(key);
    if (control && control.enabled) {
      control.patchValue(values[key], { emitEvent: !silent });
    }
  });
  form.markAsDirty();
  form.updateValueAndValidity({ emitEvent: !silent });
}
export function requireCurrentProduct(options: any[], productId: any) {
  if (!productId) {
    return;
  }
  if (!options?.some((option) => Number(option.id) === Number(productId))) {
    throw new DraftRestoreError(
      'Product: the saved product is no longer available for this customer or group. Choose an available product before continuing.',
    );
  }
}

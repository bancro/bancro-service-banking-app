import { defer, Observable } from 'rxjs';
import { finalize, timeout } from 'rxjs/operators';

interface ProductSaveState {
  saving: boolean;
  saveError: string;
}

/** Keep the draft available when validation, serialization or the request fails. */
export function submitProduct(
  state: ProductSaveState,
  valid: boolean,
  request: () => Observable<any>,
  saved: (response: any) => void,
): void {
  if (state.saving) {
    return;
  }
  if (!valid) {
    state.saveError = 'Complete the required fields in each section before saving.';
    return;
  }
  state.saving = true;
  state.saveError = '';
  defer(request)
    .pipe(
      timeout(60000),
      finalize(() => (state.saving = false)),
    )
    .subscribe({
      next: saved,
      error: (error: any) => {
        const messages = (Array.isArray(error?.error?.errors) ? error.error.errors : [])
          .map((detail: any) => detail.defaultUserMessage)
          .filter((message: any) => typeof message === 'string' && message.trim());
        state.saveError =
          [...new Set(messages)].join(' ') ||
          error?.error?.defaultUserMessage ||
          'The product could not be confirmed as saved. Your entries are preserved. Check the product list before retrying after a timeout.';
      },
    });
}

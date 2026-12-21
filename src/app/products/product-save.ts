import { formErrorMessage } from 'app/core/http/request-error-message';
import { defer, Observable } from 'rxjs';
import { finalize, timeout } from 'rxjs/operators';

interface ProductSaveState {
  saving: boolean;
  saveError: string;
  draftPanel?: {
    busy: boolean;
    candidate: any;
    submitted: boolean;
    finishSubmission: (navigate: () => void) => Promise<void>;
  };
}

/** Keep the draft available when validation, serialization or the request fails. */
export function submitProduct(
  state: ProductSaveState,
  valid: boolean,
  request: () => Observable<any>,
  saved: (response: any) => void,
): void {
  if (state.saving || state.draftPanel?.busy || state.draftPanel?.candidate || state.draftPanel?.submitted) {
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
      next: (response) => {
        if (state.draftPanel) {
          void state.draftPanel.finishSubmission(() => saved(response));
        } else {
          saved(response);
        }
      },
      error: (error: any) => {
        state.saveError =
          formErrorMessage(error, 'Products / Save product') +
          ' Your entries are preserved. Check the product list before retrying after a timeout.';
      },
    });
}

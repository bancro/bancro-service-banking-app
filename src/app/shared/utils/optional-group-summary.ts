import { of, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

/** A missing optional report must not make a real group or center unreachable. */
export function optionalGroupSummary() {
  return catchError((error: any) => {
    const missingReport = error.status === 404 && error.error?.errors?.some(
      (item: any) => item.userMessageGlobalisationCode === 'error.msg.report.name.not.found',
    );
    return missingReport ? of([{ unavailable: true }]) : throwError(error);
  });
}

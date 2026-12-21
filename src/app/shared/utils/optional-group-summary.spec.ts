import { of, throwError } from 'rxjs';
import { optionalGroupSummary } from './optional-group-summary';

describe('Optional group summary', () => {
  it('marks a missing report unavailable without inventing zero counts', () => {
    const error = {
      status: 404,
      error: { errors: [{ userMessageGlobalisationCode: 'error.msg.report.name.not.found' }] },
    };
    throwError(error)
      .pipe(optionalGroupSummary())
      .subscribe((value) => expect(value).toEqual([{ unavailable: true }]));
  });
  it('preserves actual counts', () => {
    of([{ activeClients: 3 }])
      .pipe(optionalGroupSummary())
      .subscribe((value) => expect(value).toEqual([{ activeClients: 3 }]));
  });
  it('does not hide authorization failures, missing records or server errors', () => {
    for (const status of [401, 403, 404, 500]) {
      const error = { status };
      throwError(error)
        .pipe(optionalGroupSummary())
        .subscribe({ next: () => fail('Error hidden'), error: (actual) => expect(actual).toBe(error) });
    }
  });
});

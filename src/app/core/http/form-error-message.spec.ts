import { formErrorMessage } from './request-error-message';

describe('Shared inline error corrections', () => {
  it('labels each rejected field without exposing a technical detail from another field', () => {
    const error = {
      status: 400,
      error: {
        errors: [
          { parameterName: 'approvedOnDate', defaultUserMessage: 'Choose an allowed date.' },
          { parameterName: 'approvedLoanAmount', defaultUserMessage: 'Amount exceeds principal.' },
          { parameterName: 'note', defaultUserMessage: 'SQL Exception password=hidden' },
        ],
      },
    };
    const original = JSON.stringify(error);
    const message = formErrorMessage(error, 'Loans / Approve loan');
    expect(message).toContain('Approval date');
    expect(message).toContain('Approved loan amount');
    expect(message).toContain('Choose an allowed date');
    expect(message).not.toContain('SQL');
    expect(message).not.toContain('hidden');
    expect(JSON.stringify(error)).toBe(original);
  });
  it('does not mistake timeouts or unknown outcomes for a safe validation retry', () => {
    for (const error of [null, { name: 'TimeoutError' }, { status: 408 }, { status: 503 }]) {
      expect(formErrorMessage(error, 'Payments / Send payment')).toContain('history before trying again');
    }
    expect(formErrorMessage({ status: 0 }, 'Reports / Preview', 'GET')).toContain('connection and retry');
  });
  it('names the account amount even when the backend error names a generic ID', () => {
    const message = formErrorMessage(
      {
        status: 403,
        error: { errors: [{ parameterName: 'id', defaultUserMessage: 'Insufficient account balance.' }] },
      },
      'Loans / Make repayment',
    );
    expect(message).toContain('Loans / Make repayment — Transaction amount');
    expect(message).toContain('eligible funded account');
  });
});

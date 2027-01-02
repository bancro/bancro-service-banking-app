import { HttpErrorResponse, HttpRequest } from '@angular/common/http';

const labels: { [key: string]: string } = {
  transactionAmount: 'Transaction amount',
  amount: 'Amount',
  approvedOnDate: 'Approval date',
  approvedLoanAmount: 'Approved loan amount',
  transactionDate: 'Transaction date',
  submittedOnDate: 'Submitted on',
  expectedDisbursementDate: 'Expected disbursement date',
  glAccountId: 'GL account',
  creditAccountId: 'Credit account',
  debitAccountId: 'Debit account',
  accountingRule: 'Accounting rule',
  debits: 'Debit entries',
  credits: 'Credit entries',
  accountNo: 'Account number',
  accountNumber: 'Account number',
  savingsId: 'Savings account',
};

export function requestScreen(request: HttpRequest<any>): string {
  const path = request.url.split('?')[0];
  const command = request.params.get('command') || /[?&]command=([^&]+)/.exec(request.urlWithParams)?.[1] || '';
  let screen = /\/journalentries(?:\/|$)/.test(path)
    ? request.body?.accountingRule
      ? 'Accounting / Frequent postings'
      : 'Accounting / Journal entry'
    : /\/savingsaccounts(?:\/|$)/.test(path)
    ? 'Savings'
    : /\/fixeddepositaccounts(?:\/|$)/.test(path)
    ? 'Fixed deposits'
    : /\/recurringdepositaccounts(?:\/|$)/.test(path)
    ? 'Recurring deposits'
    : /\/loans(?:\/|$)/.test(path)
    ? 'Loans'
    : /\/accounttransfers(?:\/|$)/.test(path)
    ? 'Fund transfers'
    : /\/clients(?:\/|$)/.test(path)
    ? 'Customers'
    : /\/runreports(?:\/|$)/.test(path)
    ? 'Reports'
    : /\/taxes(?:\/|$)/.test(path)
    ? 'Products / Tax configuration'
    : /\/groups(?:\/|$)/.test(path)
    ? 'Customers / Groups'
    : /\/centers(?:\/|$)/.test(path)
    ? 'Customers / Centers'
    : 'Bancro / ' +
      fieldLabel(
        path
          .split('/')
          .filter((part) => part && !/^\d+$/.test(part))
          .pop() || 'Request',
      );
  if (/\/documents(?:\/|$)/.test(path)) {
    screen += ' / Documents';
  }
  if (/\/images(?:\/|$)/.test(path)) {
    screen += ' / Photo';
  }
  if (command) {
    screen += ' / ' + fieldLabel(command);
  }
  return screen;
}

function fieldLabel(value: string): string {
  return (
    labels[value] ||
    value
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/[_-]/g, ' ')
      .replace(/^./, (c) => c.toUpperCase())
  );
}

/** Describe correction without exposing server traces, SQL, request payloads or credentials. */
export function requestErrorMessage(request: HttpRequest<any>, response: HttpErrorResponse, context?: string): string {
  const screen = context || requestScreen(request);
  const body = response.error && typeof response.error === 'object' ? response.error : {};
  const issue = Array.isArray(body.errors) ? body.errors[0] : null;
  const raw =
    issue?.defaultUserMessage ||
    body.defaultUserMessage ||
    body.message ||
    (typeof response.error === 'string' ? response.error : '');
  const code = issue?.userMessageGlobalisationCode || body.userMessageGlobalisationCode || '';
  const field = typeof issue?.parameterName === 'string' ? fieldLabel(issue.parameterName) : '';
  const action = field || (request.method === 'GET' ? 'Load' : 'Submit');
  if (!response.status || response.status === 408 || response.status >= 500) {
    if (/\/authentication\/?$/.test(request.url.split('?')[0])) {
      return 'Sign in � The sign-in service could not be reached or did not respond. Check your connection and try signing in again. If this continues, contact your administrator.';
    }
    return (
      screen +
      ' — ' +
      action +
      ': ' +
      (request.method === 'GET'
        ? 'The service could not be reached. Check the connection and retry.'
        : 'The outcome is unconfirmed. Check the record or transaction history before trying again.')
    );
  }
  if (/insufficient.*balance|balance.*insufficient/i.test(raw + ' ' + code)) {
    return (
      screen +
      ' — Transaction amount: The selected account has insufficient available balance. Reduce the amount or choose an eligible funded account.'
    );
  }
  if (code === 'error.msg.loan.close.loan.must.occur.on.or.after.latest.transaction.date') {
    return (
      screen +
      ' — Closed On: Choose a date after the latest transaction date, within the current business date. Your entries have been retained.'
    );
  }
  if (code === 'error.msg.loan.close.loan.has.money.outstanding') {
    return (
      screen + ' — Outstanding balance: Settle the remaining amount or use an authorised write-off before closing.'
    );
  }
  if (/invalid.*credit|invalid.*debit|invalid.rule/i.test(raw + ' ' + code)) {
    return (
      screen +
      ' — Accounting rule / Debit and credit accounts: Select accounts allowed by the rule, use the permitted number of lines and balance the debit and credit totals.'
    );
  }
  if (response.status === 404) {
    return (
      screen +
      ' — ' +
      action +
      ': The selected record or file is unavailable. Refresh the list and select an available record; contact an administrator if an uploaded file is missing.'
    );
  }
  const safe =
    typeof raw === 'string' &&
    raw.length <= 350 &&
    !/error\.msg\.|validation\.msg\.|SQL|Exception|stack.?trace|jdbc:|<[^>]*>|password|authorization|token|secret/i.test(
      raw,
    );
  let correction = safe && raw ? raw.replace(/`([^`]+)`/g, (_match, name) => fieldLabel(name)) : '';
  if (!correction) {
    correction =
      response.status === 403
        ? 'You cannot perform this action with the current access or account state. Check the selected account and ask an administrator to review your access.'
        : response.status === 409
        ? 'The record has changed or this request has already been processed. Refresh its status before retrying.'
        : 'The request was rejected. Check the required fields, selected accounts and business date, then submit again.';
  } else if (field) {
    correction += ' Correct ' + field.toLowerCase() + ' and submit again.';
  }
  return screen + ' — ' + action + ': ' + correction;
}

/** Inline forms share the same field labels and safe correction text as global errors. */
export function formErrorMessage(error: any, screen: string, method: 'GET' | 'POST' = 'POST'): string {
  const request = new HttpRequest(method, '/', null);
  const issues = error?.error?.errors;
  if (Array.isArray(issues) && issues.length > 1 && error.status >= 400 && error.status < 500) {
    return [
      ...new Set(
        issues
          .slice(0, 10)
          .map((issue) =>
            requestErrorMessage(request, { ...error, error: { ...error.error, errors: [issue] } }, screen),
          ),
      ),
    ].join(' ');
  }
  return requestErrorMessage(request, error || { status: 0 }, screen);
}

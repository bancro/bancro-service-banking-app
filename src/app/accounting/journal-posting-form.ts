import { Directive, OnDestroy, OnInit } from '@angular/core';
import { UntypedFormArray, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, Subscription } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { AccountingService } from './accounting.service';
import { closureDate } from './closing-entries/closure-date';
import { HttpRequest } from '@angular/common/http';
import { requestErrorMessage } from 'app/core/http/request-error-message';

/** Both posting routes share validation and response handling. No financial values use float addition. */
@Directive()
export abstract class JournalPostingFormDirective implements OnInit, OnDestroy {
  frequent = false;
  form: UntypedFormGroup;
  officeData: any[] = [];
  currencyData: any[] = [];
  paymentTypeData: any[] = [];
  accountingRuleData: any[] = [];
  glAccountData: any[] = [];
  debitAccountData: any[] = [];
  creditAccountData: any[] = [];
  allowMultipleDebitEntries = true;
  allowMultipleCreditEntries = true;
  submitting = false;
  uncertain = false;
  error = '';
  notice = '';
  maxDate = '';
  protected destroyed = new Subject<void>();
  private request: Subscription;
  private formChanges: Subscription;
  constructor(
    protected fb: UntypedFormBuilder,
    protected service: AccountingService,
    protected settings: SettingsService,
    protected route: ActivatedRoute,
    protected router: Router,
    protected auth: AuthenticationService,
  ) {}
  ngOnInit(): void {
    this.route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.request?.unsubscribe();
      this.formChanges?.unsubscribe();
      this.submitting = false;
      this.uncertain = false;
      this.error = '';
      this.notice = '';
      this.officeData = data.offices || [];
      this.currencyData = data.currencies?.selectedCurrencyOptions || [];
      this.paymentTypeData = data.paymentTypes || [];
      this.accountingRuleData = data.accountingRules || [];
      this.glAccountData = (data.glAccounts || []).filter(
        (a: any) => !a.disabled && a.usage?.id !== 2 && a.manualEntriesAllowed !== false,
      );
      this.debitAccountData = this.frequent ? [] : this.glAccountData;
      this.creditAccountData = this.frequent ? [] : this.glAccountData;
      this.allowMultipleDebitEntries = !this.frequent;
      this.allowMultipleCreditEntries = !this.frequent;
      this.maxDate = closureDate(this.settings.businessDate);
      this.form = this.fb.group({
        officeId: [null, Validators.required],
        currencyCode: ['', Validators.required],
        transactionDate: [this.maxDate, Validators.required],
        debits: this.fb.array(this.frequent ? [] : [this.createAffectedGLEntryForm()]),
        credits: this.fb.array(this.frequent ? [] : [this.createAffectedGLEntryForm()]),
        referenceNumber: ['', Validators.maxLength(100)],
        paymentTypeId: [null],
        accountNumber: ['', Validators.maxLength(50)],
        checkNumber: ['', Validators.maxLength(50)],
        routingCode: ['', Validators.maxLength(50)],
        receiptNumber: ['', Validators.maxLength(50)],
        bankNumber: ['', Validators.maxLength(50)],
        comments: ['', Validators.maxLength(500)],
      });
      if (this.frequent) {
        this.form.addControl('accountingRule', this.fb.control(null, Validators.required));
        this.formChanges = this.form
          .get('accountingRule')
          .valueChanges.pipe(takeUntil(this.destroyed))
          .subscribe((rule) => this.selectRule(rule));
      }
    });
  }
  get canSave(): boolean {
    const grants = this.auth.getCredentials()?.permissions || [];
    return grants.includes('ALL_FUNCTIONS') || grants.includes('CREATE_JOURNALENTRY');
  }
  get locked(): boolean {
    return this.submitting || this.uncertain || !!this.notice || !this.canSave;
  }
  get debits(): UntypedFormArray {
    return this.form.get('debits') as UntypedFormArray;
  }
  get credits(): UntypedFormArray {
    return this.form.get('credits') as UntypedFormArray;
  }
  get decimalPlaces(): number {
    const value = this.currencyData.find((c) => c.code === this.form?.value.currencyCode)?.decimalPlaces;
    return Number.isInteger(value) && value >= 0 && value <= 9 ? value : 2;
  }
  createAffectedGLEntryForm(): UntypedFormGroup {
    return this.fb.group({ glAccountId: [null, Validators.required], amount: ['', Validators.required] });
  }
  selectRule(rule: any): void {
    this.debits.clear();
    this.credits.clear();
    const selected = this.accountingRuleData.find((r) => r === rule);
    this.debitAccountData = selected?.debitAccounts || [];
    this.creditAccountData = selected?.creditAccounts || [];
    this.allowMultipleDebitEntries = selected?.allowMultipleDebitEntries === true;
    this.allowMultipleCreditEntries = selected?.allowMultipleCreditEntries === true;
    if (selected) {
      for (const [rows, accounts] of [
        [this.debits, this.debitAccountData],
        [this.credits, this.creditAccountData],
      ] as [UntypedFormArray, any[]][]) {
        const row = this.createAffectedGLEntryForm();
        if (accounts.length === 1) {
          row.get('glAccountId').setValue(accounts[0].id);
        }
        rows.push(row);
      }
    }
  }
  addAffectedGLEntry(rows: UntypedFormArray): void {
    if (
      this.locked ||
      (rows !== this.debits && rows !== this.credits) ||
      (rows === this.debits ? !this.allowMultipleDebitEntries : !this.allowMultipleCreditEntries)
    ) {
      return;
    }
    rows.push(this.createAffectedGLEntryForm());
  }
  removeAffectedGLEntry(rows: UntypedFormArray, index: number): void {
    if (
      !this.locked &&
      (rows === this.debits || rows === this.credits) &&
      rows.length > 1 &&
      Number.isInteger(index) &&
      index >= 0 &&
      index < rows.length
    ) {
      rows.removeAt(index);
    }
  }
  units(value: any): number | null {
    const text = String(value ?? '').trim();
    if (!/^\d+(?:\.\d+)?$/.test(text)) {
      return null;
    }
    const [whole, fractional = ''] = text.split('.');
    const trimmed = fractional.replace(/0+$/, '');
    if (trimmed.length > this.decimalPlaces) {
      return null;
    }
    const scaled = Number(whole + trimmed.padEnd(this.decimalPlaces, '0'));
    return Number.isSafeInteger(scaled) && scaled > 0 ? scaled : null;
  }
  total(rows: UntypedFormArray): number | null {
    if (!rows.length) {
      return null;
    }
    let sum = 0;
    for (const row of rows.value) {
      const n = this.units(row.amount);
      if (n === null || !Number.isSafeInteger(sum + n)) {
        return null;
      }
      sum += n;
    }
    return sum;
  }
  totalLabel(rows: UntypedFormArray): string {
    const amount = this.total(rows);
    if (amount === null) {
      return '—';
    }
    const text = String(amount).padStart(this.decimalPlaces + 1, '0');
    const whole = this.decimalPlaces ? text.slice(0, -this.decimalPlaces) : text;
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return this.decimalPlaces ? grouped + '.' + text.slice(-this.decimalPlaces) : grouped;
  }
  get balanced(): boolean {
    const debit = this.total(this.debits);
    return debit !== null && debit === this.total(this.credits);
  }
  submit(): void {
    if (this.locked) {
      return;
    }
    this.form.markAllAsTouched();
    this.error = '';
    if (this.form.invalid) {
      this.error = 'Complete the required fields and check the field lengths.';
      return;
    }
    const value = this.form.value;
    if (
      !this.officeData.some((o) => o.id === value.officeId) ||
      !this.currencyData.some((c) => c.code === value.currencyCode) ||
      (value.paymentTypeId !== null && !this.paymentTypeData.some((p) => p.id === value.paymentTypeId))
    ) {
      this.error = 'Choose an office, currency and payment type from the available options.';
      return;
    }
    if (this.frequent && !this.accountingRuleData.includes(value.accountingRule)) {
      this.error = 'Choose an available accounting rule.';
      return;
    }
    const date = closureDate(value.transactionDate);
    if (!date || date < '2000-01-01' || !this.maxDate || date > this.maxDate) {
      this.error = 'Choose a valid transaction date on or before the business date.';
      return;
    }
    if (!this.balanced) {
      this.error = 'Enter positive amounts using the currency precision. Total debits and credits must match.';
      return;
    }
    for (const [rows, accounts, multiple] of [
      [this.debits, this.debitAccountData, this.allowMultipleDebitEntries],
      [this.credits, this.creditAccountData, this.allowMultipleCreditEntries],
    ] as [UntypedFormArray, any[], boolean][]) {
      if (
        (!multiple && rows.length !== 1) ||
        rows.value.some(
          (row: any) =>
            !accounts.some((a) => a.id === row.glAccountId && !a.disabled && a.manualEntriesAllowed !== false),
        )
      ) {
        this.error = 'Choose valid posting accounts for every line and follow the selected rule.';
        return;
      }
    }
    const payload: any = {
      ...value,
      transactionDate: date,
      dateFormat: 'yyyy-MM-dd',
      locale: this.settings.language.code,
    };
    if (this.frequent) {
      payload.accountingRule = value.accountingRule.id;
    }
    if (payload.paymentTypeId === null) {
      delete payload.paymentTypeId;
    }
    for (const side of ['debits', 'credits']) {
      payload[side] = value[side].map((row: any) => ({
        glAccountId: row.glAccountId,
        amount: Number(String(row.amount).trim()),
      }));
    }
    this.submitting = true;
    this.request = this.service
      .createJournalEntry(payload)
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.submitting = false)),
      )
      .subscribe({
        next: (result: any) => {
          const posted = result?.transactionId && !result?.rollbackTransaction;
          this.notice = posted
            ? 'Journal transaction created.'
            : 'Request submitted for approval. No posted transaction has been confirmed.';
          if (posted) {
            this.router.navigate(['/accounting/journal-entries/transactions/view', result.transactionId]);
          }
        },
        error: (error: any) => {
          this.uncertain = ![400, 401, 403, 404, 409, 422].includes(error?.status);
          const screen = this.frequent ? 'Accounting / Frequent postings' : 'Accounting / Journal entry';
          const ruleMessage = error?.error?.errors?.find((item: any) =>
            ['error.msg.glJournalEntry.invalid.rule.entries', 'error.msg.glJournalEntry.invalid.rule.account'].includes(
              item.userMessageGlobalisationCode,
            ),
          )?.defaultUserMessage;
          this.error = this.uncertain
            ? screen +
              ': The posting outcome is unconfirmed. Review journal entries before creating another request; your entries are retained.'
            : ruleMessage
            ? screen + ': ' + ruleMessage + ' Your entries are retained.'
            : requestErrorMessage(new HttpRequest('POST', '/journalentries', payload), error) +
              ' Your entries are retained.';
        },
      });
  }
  cancel(): void {
    if (!this.submitting) {
      this.router.navigate(['/accounting/journal-entries']);
    }
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }
}

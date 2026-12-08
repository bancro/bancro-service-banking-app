import { Directive, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { Dates } from 'app/core/utils/dates';
import { OrganizationService } from '../../organization.service';

@Directive()
export abstract class CashOperationDirective implements OnInit, OnDestroy {
  abstract mode: 'allocate' | 'settle';
  cashierData: any;
  form: UntypedFormGroup;
  maxDate = '';
  error = '';
  notice = '';
  saving = false;
  uncertain = false;
  review: any = null;
  private destroyed = new Subject<void>();
  constructor(
    protected builder: UntypedFormBuilder,
    protected route: ActivatedRoute,
    protected dates: Dates,
    protected service: OrganizationService,
    protected settings: SettingsService,
    protected router: Router,
    protected auth: AuthenticationService,
  ) {}
  get title(): string {
    return this.mode === 'allocate' ? 'Allocate cash' : 'Settle cash';
  }
  get canSave(): boolean {
    const permissions = this.auth.getCredentials()?.permissions || [];
    return (
      permissions.includes('ALL_FUNCTIONS') ||
      permissions.includes(this.mode === 'allocate' ? 'ALLOCATECASHTOCASHIER_TELLER' : 'SETTLECASHFROMCASHIER_TELLER')
    );
  }
  get locked(): boolean {
    return this.saving || this.uncertain || !!this.notice;
  }
  ngOnInit(): void {
    this.maxDate = this.dates.formatDate(this.settings.businessDate, 'yyyy-MM-dd') || '';
    this.form = this.builder.group({
      txnDate: [this.maxDate, Validators.required],
      currencyCode: ['', Validators.required],
      txnAmount: [
        '',
        [
          Validators.required,
          (control: any) =>
            Number.isFinite(Number(control.value)) && Number(control.value) > 0 ? null : { positive: true },
        ],
      ],
      txnNote: [
        '',
        [Validators.required, (control: any) => (String(control.value || '').trim() ? null : { required: true })],
      ],
    });
    this.route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.cashierData = data.cashierTemplate;
      if (!this.cashierData?.tellerId || !this.cashierData?.cashierId) {
        this.error = 'Cashier details are unavailable. Return to the cashier and open this action again.';
      }
    });
    this.form.valueChanges.pipe(takeUntil(this.destroyed)).subscribe(() => (this.review = null));
  }
  displayDate(value: any): string {
    return value ? this.dates.formatDate(this.dates.parseDate(value), 'dd MMMM yyyy') : 'Not set';
  }
  get valid(): boolean {
    const value = this.form?.value;
    const date = value?.txnDate || '';
    const actual = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(date + 'T00:00:00Z') : null;
    return !!(
      this.form?.valid &&
      this.cashierData?.tellerId &&
      this.cashierData?.cashierId &&
      actual &&
      !isNaN(actual.getTime()) &&
      actual.toISOString().slice(0, 10) === date &&
      date >= '2000-01-01' &&
      this.maxDate &&
      date <= this.maxDate &&
      this.cashierData.currencyOptions?.some((c: any) => c.code === value.currencyCode)
    );
  }
  reviewSave(): void {
    if (this.locked || !this.canSave) {
      return;
    }
    this.form.markAllAsTouched();
    if (!this.valid) {
      this.error = 'Select a valid business date and currency, a positive amount and a note.';
      return;
    }
    this.error = '';
    this.review = {
      ...this.form.value,
      txnNote: this.form.value.txnNote.trim(),
      dateFormat: 'yyyy-MM-dd',
      locale: this.settings.language.code,
    };
  }
  confirm(): void {
    if (this.locked || !this.review || !this.canSave || !this.valid) {
      return;
    }
    const payload = { ...this.review };
    this.saving = true;
    this.error = '';
    const request =
      this.mode === 'allocate'
        ? this.service.allocateCash(this.cashierData.tellerId, this.cashierData.cashierId, payload)
        : this.service.settleCash(this.cashierData.tellerId, this.cashierData.cashierId, payload);
    request
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.saving = false)),
      )
      .subscribe({
        next: (result) => {
          if (result?.resourceId === this.cashierData.cashierId && result?.subResourceId > 0) {
            this.notice = 'Cash transaction recorded. Review the cashier transaction history.';
            this.review = null;
          } else if (result?.commandId && !result?.resourceId) {
            this.notice =
              'Request submitted for approval. Check maker-checker tasks before submitting another request.';
            this.review = null;
          } else {
            this.uncertain = true;
            this.error = 'The result could not be verified. Check cashier history and approval tasks before retrying.';
          }
        },
        error: (failure) => {
          this.uncertain = !failure.status || failure.status >= 500;
          this.error = this.uncertain
            ? 'The result is uncertain. Check cashier history and approval tasks before retrying.'
            : failure.error?.errors?.[0]?.defaultUserMessage ||
              'The request was rejected. Review the details and try again.';
          this.review = null;
        },
      });
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }
}

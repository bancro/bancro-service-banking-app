import { formErrorMessage } from 'app/core/http/request-error-message';
import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { FixedDepositsService } from '../../fixed-deposits.service';
import { SettingsService } from 'app/settings/settings.service';
import { Dates } from 'app/core/utils/dates';

@Component({
  selector: 'mifosx-premature-close-fixed-deposits-account',
  templateUrl: './premature-close-fixed-deposits-account.component.html',
  styleUrls: ['./premature-close-fixed-deposits-account.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PrematureCloseFixedDepositsAccountComponent implements OnInit, OnDestroy {
  prematureCloseAccountForm: UntypedFormGroup;
  accountId: string;
  maxDate = '';
  minDate = '';
  currencyCode = '';
  savingsAccountsData: any[] = [];
  onAccountClosureOptions: any[] = [];
  paymentTypes: any[] = [];
  preview: any = null;
  previewDate = '';
  previewing = false;
  saving = false;
  uncertain = false;
  notice = '';
  error = '';
  private destroyed = new Subject<void>();
  constructor(
    private formBuilder: UntypedFormBuilder,
    private fixedDepositsService: FixedDepositsService,
    private dateUtils: Dates,
    private route: ActivatedRoute,
    private router: Router,
    private settingsService: SettingsService,
  ) {
    this.accountId = this.route.parent.snapshot.params.fixedDepositAccountId;
  }
  ngOnInit(): void {
    this.maxDate = this.dateUtils.formatDate(this.settingsService.businessDate, 'yyyy-MM-dd');
    this.prematureCloseAccountForm = this.formBuilder.group({
      closedOnDate: [this.maxDate, Validators.required],
      onAccountClosureId: [null, Validators.required],
      toSavingsAccountId: [null],
      paymentTypeId: [null],
      transferDescription: [''],
      note: [''],
    });
    this.prematureCloseAccountForm
      .get('closedOnDate')
      .valueChanges.pipe(takeUntil(this.destroyed))
      .subscribe(() => {
        this.preview = null;
        this.previewDate = '';
        this.error = '';
      });
    this.prematureCloseAccountForm
      .get('onAccountClosureId')
      .valueChanges.pipe(takeUntil(this.destroyed))
      .subscribe((value) => {
        const destination = this.prematureCloseAccountForm.get('toSavingsAccountId');
        const payment = this.prematureCloseAccountForm.get('paymentTypeId');
        destination.setValidators(value === 200 ? Validators.required : []);
        payment.setValidators(value === 100 ? Validators.required : []);
        destination.setValue(null);
        payment.setValue(null);
        destination.updateValueAndValidity();
        payment.updateValueAndValidity();
      });
    this.fixedDepositsService
      .getFixedDepositsAccountData(this.accountId)
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: (account) => {
          this.currencyCode = account.currency?.code || '';
          const date = account.timeline?.activatedOnDate;
          if (Array.isArray(date)) {
            this.minDate = date
              .map((value: number, index: number) => (index ? String(value).padStart(2, '0') : String(value)))
              .join('-');
          }
        },
        error: () => {
          this.error = 'Account details could not be loaded. Reload before continuing.';
          this.uncertain = true;
        },
      });
  }
  get dateValid(): boolean {
    const value = this.prematureCloseAccountForm?.value.closedOnDate;
    return (
      !!value && /^\d{4}-\d{2}-\d{2}$/.test(value) && value <= this.maxDate && (!this.minDate || value >= this.minDate)
    );
  }
  calculatePrematureAmount(): void {
    if (this.previewing || this.saving || this.uncertain || !this.dateValid) {
      return;
    }
    this.previewing = true;
    this.error = '';
    this.preview = null;
    const date = this.prematureCloseAccountForm.value.closedOnDate;
    this.fixedDepositsService
      .executeFixedDepositsAccountCommand(this.accountId, 'calculatePrematureAmount', {
        closedOnDate: date,
        dateFormat: 'yyyy-MM-dd',
        locale: this.settingsService.language.code,
      })
      .pipe(
        takeUntil(this.destroyed),
        finalize(() => (this.previewing = false)),
      )
      .subscribe({
        next: (response) => {
          if (this.prematureCloseAccountForm.value.closedOnDate !== date) {
            return;
          }
          if (!Number.isFinite(Number(response.maturityAmount)) || response.maturityAmount == null) {
            this.error = 'A valid settlement preview was not returned.';
            return;
          }
          this.preview = response;
          this.previewDate = date;
          this.savingsAccountsData = (response.savingsAccounts || []).filter(
            (a: any) => String(a.id) !== String(this.accountId),
          );
          this.onAccountClosureOptions = (response.onAccountClosureOptions || []).filter((o: any) =>
            [100, 200].includes(o.id),
          );
          this.paymentTypes = response.paymentTypeOptions || [];
          this.prematureCloseAccountForm.patchValue({
            onAccountClosureId: null,
            toSavingsAccountId: null,
            paymentTypeId: null,
          });
        },
        error: (failure) => (this.error = this.message(failure, 'The settlement preview could not be calculated.')),
      });
  }
  get canSubmit(): boolean {
    if (
      !this.preview ||
      this.previewDate !== this.prematureCloseAccountForm.value.closedOnDate ||
      !this.dateValid ||
      this.prematureCloseAccountForm.invalid ||
      this.previewing ||
      this.saving ||
      this.uncertain ||
      !!this.notice
    ) {
      return false;
    }
    const value = this.prematureCloseAccountForm.value;
    return (
      this.onAccountClosureOptions.some((o) => o.id === value.onAccountClosureId) &&
      (value.onAccountClosureId === 200
        ? this.savingsAccountsData.some((a) => a.id === value.toSavingsAccountId)
        : this.paymentTypes.some((p) => p.id === value.paymentTypeId))
    );
  }
  submit(): void {
    this.prematureCloseAccountForm.markAllAsTouched();
    if (!this.canSubmit) {
      return;
    }
    const value = this.prematureCloseAccountForm.value;
    const data: any = {
      closedOnDate: value.closedOnDate,
      onAccountClosureId: value.onAccountClosureId,
      note: value.note,
      dateFormat: 'yyyy-MM-dd',
      locale: this.settingsService.language.code,
    };
    if (value.onAccountClosureId === 200) {
      data.toSavingsAccountId = value.toSavingsAccountId;
      data.transferDescription = value.transferDescription;
    } else {
      data.paymentTypeId = value.paymentTypeId;
    }
    this.saving = true;
    this.error = '';
    this.fixedDepositsService
      .executeFixedDepositsAccountCommand(this.accountId, 'prematureClose', data)
      .pipe(
        takeUntil(this.destroyed),
        finalize(() => (this.saving = false)),
      )
      .subscribe({
        next: (response) => {
          if (String(response.resourceId) === String(this.accountId)) {
            this.router.navigate(['../../'], { relativeTo: this.route });
          } else if (response.commandId) {
            this.notice = 'Closure submitted for approval. Review its status before making another request.';
          } else {
            this.uncertain = true;
            this.error = 'Closure could not be confirmed. Check the account before retrying.';
          }
        },
        error: (failure) => {
          this.uncertain = !failure.status || failure.status >= 500;
          this.error =
            this.message(failure, 'Closure was not confirmed.') +
            (this.uncertain ? ' Check the account before retrying.' : '');
        },
      });
  }
  cancel(): void {
    if (!this.saving) {
      this.router.navigate(['../../'], { relativeTo: this.route });
    }
  }
  private message(failure: any, fallback: string): string {
    return formErrorMessage(failure, 'Fixed deposits / Premature closure / ' + fallback);
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }
}

/** Angular Imports */
import { Component, OnInit, OnDestroy, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { SettingsService } from 'app/settings/settings.service';

/** Custom Services */
import { FixedDepositsService } from '../../fixed-deposits.service';
import { ClientsService } from 'app/clients/clients.service';
import { EMPTY, Subject } from 'rxjs';
import { DraftRestoreError, firstDraftValue } from 'app/shared/application-drafts/application-draft-forms';
import { catchError, switchMap, takeUntil, tap } from 'rxjs/operators';

/**
 * Fixed Deposits Account Details Step
 */
@Component({
  selector: 'mifosx-fixed-deposit-account-details-step',
  templateUrl: './fixed-deposit-account-details-step.component.html',
  styleUrls: ['./fixed-deposit-account-details-step.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FixedDepositAccountDetailsStepComponent implements OnInit, OnDestroy {
  /** Fixed Deposits Account Template */
  @Input() fixedDepositsAccountTemplate: any;

  /** Minimum date allowed. */
  minDate = new Date(2000, 0, 1);
  /** Maximum date allowed. */
  maxDate = new Date();
  /** Product Data */
  productData: any;
  /** Field Officer Data */
  fieldOfficerData: any;
  /** For edit savings form */
  isFieldOfficerPatched = false;
  /** Fixed Deposits Account Details Form */
  fixedDepositAccountDetailsForm: UntypedFormGroup;

  fundingSavingsAccountData: any[] = [];
  allFundingSavingsAccountData: any[] = [];
  selectedProductCurrencyCode = '';
  loadingProduct = false;
  loadingAccounts = true;
  productError = '';
  fundingError = '';
  fundingSelectionNotice = '';
  private accountsLoaded = false;
  private productLoaded = false;
  private readonly destroyed = new Subject<void>();

  /** Fixed Deposits Account Template with product data  */
  @Output() fixedDepositsAccountProductTemplate = new EventEmitter();

  /**
   * Sets fixed deposits account details form.
   * @param {FormBuilder} formBuilder Form Builder.
   * @param {FixedDepositsService} fixedDepositsService Fixed Deposits Service.
   * @param {SettingsService} settingsService Settings Service
   */
  constructor(
    private formBuilder: UntypedFormBuilder,
    private fixedDepositsService: FixedDepositsService,
    private settingsService: SettingsService,
    private clientsService: ClientsService,
  ) {
    this.createFixedDepositsAccountDetailsForm();
  }

  ngOnInit() {
    this.maxDate = this.settingsService.businessDate;
    const savedFunding =
      this.fixedDepositsAccountTemplate?.linkedAccount?.id ?? this.fixedDepositsAccountTemplate?.linkAccountId;
    if (savedFunding) {
      this.fixedDepositAccountDetailsForm.patchValue({ fundingSavingsAccountId: Number(savedFunding) });
    }
    this.buildDependencies();
    if (this.fixedDepositsAccountTemplate) {
      this.productData = this.fixedDepositsAccountTemplate.productOptions.filter(
        (item: { name: string }) => !item.name?.includes('_CUSTOM'),
      );
      if (this.fixedDepositsAccountTemplate.depositProductId) {
        this.fixedDepositAccountDetailsForm.patchValue({
          productId: this.fixedDepositsAccountTemplate.depositProductId,
          submittedOnDate:
            this.fixedDepositsAccountTemplate.timeline.submittedOnDate &&
            this.dateValue(this.fixedDepositsAccountTemplate.timeline.submittedOnDate),
        });
      }
    }
  }

  /**
   * Creates fixed deposits account details form.
   */
  createFixedDepositsAccountDetailsForm() {
    this.fixedDepositAccountDetailsForm = this.formBuilder.group({
      productId: ['', Validators.required],
      submittedOnDate: ['', Validators.required],
      fieldOfficerId: [''],
      fundingSavingsAccountId: ['', Validators.required],
    });
  }

  /**
   * Fetches fixed deposits account product template on productId value changes
   */
  buildDependencies() {
    const clientId = this.fixedDepositsAccountTemplate.clientId;
    this.fixedDepositAccountDetailsForm
      .get('productId')
      .valueChanges.pipe(
        tap(() => {
          this.loadingProduct = true;
          this.productLoaded = false;
          this.productError = '';
          this.fixedDepositAccountDetailsForm.get('fundingSavingsAccountId').disable({ emitEvent: false });
        }),
        switchMap((productId: string) =>
          this.fixedDepositsService.getFixedDepositsAccountTemplate(clientId, productId).pipe(
            catchError(() => {
              this.loadingProduct = false;
              this.productError = 'The product details could not be loaded. Select the product again to retry.';
              this.fixedDepositAccountDetailsForm.get('productId').setErrors({ unavailable: true });
              return EMPTY;
            }),
          ),
        ),
        takeUntil(this.destroyed),
      )
      .subscribe((response: any) => {
        this.loadingProduct = false;
        this.productLoaded = true;
        this.fixedDepositAccountDetailsForm.get('productId').updateValueAndValidity({ emitEvent: false });
        this.fixedDepositsAccountProductTemplate.emit(response);
        this.selectedProductCurrencyCode = this.resolveCurrencyCode(response);
        this.filterFundingAccountsForSelectedProduct();
        this.fieldOfficerData = response.fieldOfficerOptions;
        if (!this.isFieldOfficerPatched && this.fixedDepositsAccountTemplate.fieldOfficerId) {
          this.fixedDepositAccountDetailsForm
            .get('fieldOfficerId')
            .patchValue(this.fixedDepositsAccountTemplate.fieldOfficerId);
          this.isFieldOfficerPatched = true;
        } else {
          this.fixedDepositAccountDetailsForm.get('fieldOfficerId').patchValue('');
        }
      });

    this.loadFundingAccounts(clientId);
  }

  retryFundingAccounts() {
    this.loadFundingAccounts(this.fixedDepositsAccountTemplate.clientId);
  }

  /** Validate a saved funding choice before replacing any current form values. */
  async draftFundingAccounts(product: any, saved: any): Promise<any[]> {
    const response: any = await firstDraftValue(
      this.clientsService.getClientAccountData(this.fixedDepositsAccountTemplate.clientId),
    );
    const accounts = (response.savingsAccounts || []).filter(
      (account: any) => account.status?.active && account.depositType?.id === 100,
    );
    if (
      saved.fundingSavingsAccountId &&
      (!product ||
        !accounts.some(
          (account: any) =>
            Number(account.id) === Number(saved.fundingSavingsAccountId) &&
            this.resolveCurrencyCode(account) === this.resolveCurrencyCode(product),
        ))
    ) {
      throw new DraftRestoreError(
        'Funding account: the saved account is no longer active or does not match the product currency.',
      );
    }
    return accounts;
  }

  restoreDraftProduct(product: any, accounts: any[]) {
    this.allFundingSavingsAccountData = accounts;
    this.accountsLoaded = true;
    this.productLoaded = !!product;
    this.loadingAccounts = this.loadingProduct = false;
    this.productError = this.fundingError = this.fundingSelectionNotice = '';
    this.selectedProductCurrencyCode = this.resolveCurrencyCode(product);
    this.fieldOfficerData = product?.fieldOfficerOptions || [];
    this.fundingSavingsAccountData = [];
    this.fixedDepositAccountDetailsForm.get('fundingSavingsAccountId').disable({ emitEvent: false });
    this.filterFundingAccountsForSelectedProduct();
  }

  retryProduct() {
    const product = this.fixedDepositAccountDetailsForm.get('productId');
    product.setValue(product.value);
  }

  private loadFundingAccounts(clientId: string) {
    this.loadingAccounts = true;
    this.fundingError = '';
    this.clientsService
      .getClientAccountData(clientId)
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: (response: any) => {
          this.loadingAccounts = false;
          this.accountsLoaded = true;
          this.allFundingSavingsAccountData = (response.savingsAccounts || []).filter(
            (item: any) => item.status?.active && item.depositType?.id === 100,
          );
          this.filterFundingAccountsForSelectedProduct();
        },
        error: () => {
          this.loadingAccounts = false;
          this.accountsLoaded = false;
          this.fundingError = 'Funding accounts could not be loaded. Retry before continuing.';
          this.fixedDepositAccountDetailsForm.get('fundingSavingsAccountId').disable({ emitEvent: false });
        },
      });
  }

  private dateValue(value: any): string {
    if (Array.isArray(value)) {
      return value.map((part, index) => (index ? String(part).padStart(2, '0') : String(part))).join('-');
    }
    const date = new Date(value);
    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-');
  }

  get maxDateValue(): string {
    return this.dateValue(this.maxDate);
  }

  ngOnDestroy() {
    this.destroyed.next();
    this.destroyed.complete();
  }

  get canContinue(): boolean {
    const date = this.fixedDepositAccountDetailsForm.get('submittedOnDate').value;
    return (
      this.fixedDepositAccountDetailsForm.valid &&
      date >= '2000-01-01' &&
      date <= this.maxDateValue &&
      this.accountsLoaded &&
      this.productLoaded &&
      !this.loadingProduct &&
      !this.loadingAccounts
    );
  }

  private resolveCurrencyCode(source: any): string {
    return (
      source?.currency?.code ||
      source?.currencyCode ||
      source?.currency?.name ||
      source?.currency ||
      ''
    ).toString();
  }

  private filterFundingAccountsForSelectedProduct() {
    if (!this.accountsLoaded || !this.productLoaded) {
      return;
    }
    const selectedCurrency = this.selectedProductCurrencyCode;
    this.fundingSavingsAccountData = (this.allFundingSavingsAccountData || []).filter((account: any) => {
      const accountCurrency = this.resolveCurrencyCode(account);
      return !!selectedCurrency && accountCurrency === selectedCurrency;
    });

    const fundingControl = this.fixedDepositAccountDetailsForm.get('fundingSavingsAccountId');
    fundingControl.enable({ emitEvent: false });
    const selectedFundingAccountId = fundingControl.value;
    if (
      selectedFundingAccountId &&
      !this.fundingSavingsAccountData.some((account: any) => Number(account.id) === Number(selectedFundingAccountId))
    ) {
      this.fixedDepositAccountDetailsForm.get('fundingSavingsAccountId').patchValue('');
      this.fundingSelectionNotice =
        'The previously selected funding account is not eligible for this product. Choose an active savings account in the same currency.';
    }
  }

  /**
   * Returns fixed deposits account details form value.
   */
  get fixedDepositAccountDetails() {
    const fixedDepositAccountDetails = { ...this.fixedDepositAccountDetailsForm.value };
    if (fixedDepositAccountDetails.fundingSavingsAccountId) {
      fixedDepositAccountDetails.linkAccountId = fixedDepositAccountDetails.fundingSavingsAccountId;
    }
    for (const key in fixedDepositAccountDetails) {
      if (fixedDepositAccountDetails[key] === '') {
        delete fixedDepositAccountDetails[key];
      }
    }
    return fixedDepositAccountDetails;
  }
}

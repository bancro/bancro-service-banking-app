import { formErrorMessage } from 'app/core/http/request-error-message';
/** Angular Imports */
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, UntypedFormControl, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';

/** Custom Services */
import { ProductsService } from '../../products.service';
import { SettingsService } from 'app/settings/settings.service';
import { Dates } from 'app/core/utils/dates';
import { finalize } from 'rxjs/operators';

/**
 * Create charge component.
 */
@Component({
  selector: 'mifosx-create-charge',
  templateUrl: './create-charge.component.html',
  styleUrls: ['./create-charge.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateChargeComponent implements OnInit {
  isEdit = false;
  saving = false;
  saveUncertain = false;
  error = '';

  /** Charge form. */
  chargeForm: UntypedFormGroup;
  /** Charges template data. */
  chargesTemplateData: any;
  /** Charge time type data. */
  chargeTimeTypeData: any;
  /** Charge calculation type data. */
  chargeCalculationTypeData: any[] = [];
  /** Income and liability account data */
  incomeAndLiabilityAccountData: any;
  /** Minimum due date allowed. */
  minDate = new Date(2000, 0, 1);
  /** Maximum due date allowed. */
  maxDate = new Date(new Date().setFullYear(new Date().getFullYear() + 1));
  /** Repeat every label */
  repeatEveryLabel: string;
  /** Currency decimal places */
  currencyDecimalPlaces: number;

  /**
   * Retrieves the charges template data and income and liability account data from `resolve`.
   * @param {FormBuilder} formBuilder Form Builder.
   * @param {ProductsService} productsService Products Service.
   * @param {ActivatedRoute} route Activated Route.
   * @param {Router} router Router for navigation.
   * @param {Dates} dateUtils Date Utils to format date.
   * @param {SettingsService} settingsService Settings Service
   */
  constructor(
    private formBuilder: UntypedFormBuilder,
    private productsService: ProductsService,
    private route: ActivatedRoute,
    private router: Router,
    private dateUtils: Dates,
    private settingsService: SettingsService,
  ) {
    this.route.data.subscribe((data: { chargesTemplate: any }) => {
      this.chargesTemplateData = data.chargesTemplate;
      this.isEdit = !!data.chargesTemplate.id;
      const accounts = data.chargesTemplate.incomeOrLiabilityAccountOptions || {};
      this.incomeAndLiabilityAccountData = [
        ...(accounts.incomeAccountOptions || []),
        ...(accounts.liabilityAccountOptions || []),
      ];
    });
  }

  /**
   * Creates and sets the charge form.
   */
  ngOnInit() {
    this.createChargeForm();
    this.setChargeForm();
    this.setConditionalControls();
    if (this.isEdit) {
      this.restoreCharge();
    }
  }

  restoreCharge() {
    const data = this.chargesTemplateData;
    this.chargeForm.patchValue({ chargeAppliesTo: data.chargeAppliesTo.id });
    this.chargeForm.patchValue({ chargeTimeType: data.chargeTimeType.id });
    if (data.feeFrequency && this.chargeForm.get('addFeeFrequency')) {
      this.chargeForm.get('addFeeFrequency').setValue(true);
    }
    const monthDay = data.feeOnMonthDay;
    this.chargeForm.patchValue({
      name: data.name,
      currencyCode: data.currency.code,
      amount: data.amount,
      chargeCalculationType: data.chargeCalculationType.id,
      chargePaymentMode: data.chargePaymentMode?.id,
      active: data.active,
      penalty: data.penalty,
      incomeAccountId: data.incomeOrLiabilityAccount?.id || '',
      taxGroupId: data.taxGroup?.id || '',
      minCap: data.minCap ?? '',
      maxCap: data.maxCap ?? '',
      feeFrequency: data.feeFrequency?.id,
      feeInterval: data.feeInterval,
      feeOnMonthDay: Array.isArray(monthDay)
        ? `2000-${String(monthDay[0]).padStart(2, '0')}-${String(monthDay[1]).padStart(2, '0')}`
        : '',
    });
    this.chargeForm.get('chargeAppliesTo').disable({ emitEvent: false });
    if (data.taxGroup) {
      this.chargeForm.get('taxGroupId').disable();
    }
  }

  fieldError(name: string): string {
    const control = this.chargeForm.get(name);
    if (!control || !control.touched || !control.invalid) {
      return '';
    }
    if (control.hasError('required')) {
      return 'This field is required.';
    }
    if (control.hasError('maxlength')) {
      return 'Use no more than 100 characters.';
    }
    if (name === 'name') {
      return 'Enter a charge name containing text.';
    }
    if (name === 'feeInterval') {
      return this.chargeForm.get('chargeTimeType').value === 7
        ? 'Enter a whole number from 1 to 12.'
        : 'Enter a positive whole number.';
    }
    return 'Enter a valid positive amount using the selected currency precision.';
  }

  get capOrderInvalid(): boolean {
    const { minCap, maxCap } = this.chargeForm.value;
    return minCap !== '' && maxCap !== '' && minCap != null && maxCap != null && Number(minCap) > Number(maxCap);
  }

  /**
   * Creates the charge form.
   */
  createChargeForm() {
    this.chargeForm = this.formBuilder.group({
      chargeAppliesTo: ['', Validators.required],
      name: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)]],
      currencyCode: ['', Validators.required],
      chargeTimeType: ['', Validators.required],
      chargeCalculationType: ['', Validators.required],
      amount: ['', [Validators.required, Validators.pattern('^\\s*(?=.*[1-9])\\d*(?:\\.\\d+)?\\s*$')]],
      active: [false],
      penalty: [false],
      taxGroupId: [''],
      minCap: ['', Validators.pattern(/^\s*(?=.*[1-9])\d*(?:\.\d+)?\s*$/)],
      maxCap: ['', Validators.pattern(/^\s*(?=.*[1-9])\d*(?:\.\d+)?\s*$/)],
    });
  }

  /**
   * Sets the charge calculation type and charge time type data
   */
  setChargeForm() {
    this.chargeForm.get('chargeAppliesTo').valueChanges.subscribe((chargeAppliesTo) => {
      switch (chargeAppliesTo) {
        case 1:
          this.chargeCalculationTypeData = this.chargesTemplateData.loanChargeCalculationTypeOptions;
          this.chargeTimeTypeData = this.chargesTemplateData.loanChargeTimeTypeOptions;
          break;
        case 2:
          this.chargeCalculationTypeData = this.chargesTemplateData.savingsChargeCalculationTypeOptions;
          this.chargeTimeTypeData = this.chargesTemplateData.savingsChargeTimeTypeOptions;
          break;
        case 3:
          this.chargeCalculationTypeData = this.chargesTemplateData.clientChargeCalculationTypeOptions;
          this.chargeTimeTypeData = this.chargesTemplateData.clientChargeTimeTypeOptions;
          break;
        case 4:
          this.chargeCalculationTypeData = this.chargesTemplateData.shareChargeCalculationTypeOptions;
          this.chargeTimeTypeData = this.chargesTemplateData.shareChargeTimeTypeOptions;
          break;
        default:
          this.chargeCalculationTypeData = [];
          this.chargeTimeTypeData = [];
      }
    });
  }

  /**
   * @returns {any} Filtered charge calculation type data.
   */
  filteredChargeCalculationType(): any {
    return this.chargeCalculationTypeData.filter((chargeCalculationType: any) => {
      if (this.chargeForm.get('chargeTimeType').value === 13 && chargeCalculationType.id !== 1) {
        return false;
      }
      if (this.chargeForm.get('chargeTimeType').value === 12 && ![1, 5].includes(chargeCalculationType.id)) {
        return false;
      }
      if (this.chargeForm.get('chargeTimeType').value !== 12 && chargeCalculationType.id === 5) {
        return false;
      }
      if (this.chargeForm.get('chargeAppliesTo').value === 2) {
        if (
          !(
            this.chargeForm.get('chargeTimeType').value === 5 ||
            this.chargeForm.get('chargeTimeType').value === 16 ||
            this.chargeForm.get('chargeTimeType').value === 17
          ) &&
          chargeCalculationType.id === 2
        ) {
          return false;
        }
      }
      return true;
    });
  }

  /**
   * Sets the conditional controls of the user form
   */
  setConditionalControls() {
    this.chargeForm.get('chargeAppliesTo').valueChanges.subscribe((chargeAppliesTo) => {
      this.chargeForm.get('penalty').enable();
      switch (chargeAppliesTo) {
        case 1: // Loan
          this.chargeForm.addControl('chargePaymentMode', new UntypedFormControl('', Validators.required));
          this.chargeForm.removeControl('incomeAccountId');
          break;
        case 2: // Savings
          this.chargeForm.removeControl('chargePaymentMode');
          this.chargeForm.removeControl('incomeAccountId');
          break;
        case 3: // Client
          this.chargeForm.removeControl('chargePaymentMode');
          this.chargeForm.addControl('incomeAccountId', new UntypedFormControl(''));
          break;
        case 4: // Shares
          this.chargeForm.removeControl('chargePaymentMode');
          this.chargeForm.removeControl('incomeAccountId');
          this.chargeForm.get('penalty').setValue(false);
          this.chargeForm.get('penalty').disable();
          break;
      }
      this.chargeForm.get('chargeCalculationType').reset('');
      this.chargeForm.get('chargeTimeType').reset('');
    });
    this.chargeForm.get('chargeTimeType').valueChanges.subscribe((chargeTimeType) => {
      const selectedCalculation = this.chargeForm.get('chargeCalculationType');
      if (!this.filteredChargeCalculationType().some((item: any) => item.id === selectedCalculation.value)) {
        selectedCalculation.reset('');
      }
      this.chargeForm.removeControl('feeFrequency');
      this.chargeForm.removeControl('feeInterval');
      this.chargeForm.removeControl('feeOnMonthDay');
      this.chargeForm.removeControl('addFeeFrequency');
      if (this.chargeForm.get('chargeAppliesTo').value !== 4) {
        this.chargeForm.get('penalty').enable();
      }
      switch (chargeTimeType) {
        case 6: // Annual Fee
          this.chargeForm.addControl('feeOnMonthDay', new UntypedFormControl('', Validators.required));
          break;
        case 7: // Monthly Fee
          this.chargeForm.addControl('feeOnMonthDay', new UntypedFormControl('', Validators.required));
          this.chargeForm.addControl(
            'feeInterval',
            new UntypedFormControl('', [
              Validators.required,
              Validators.min(1),
              Validators.max(12),
              Validators.pattern('^[1-9]\\d*$'),
            ]),
          );
          this.repeatEveryLabel = 'Months';
          break;
        case 9: // Overdue Fee
          this.chargeForm.get('penalty').setValue(true);
          this.chargeForm.addControl('addFeeFrequency', new UntypedFormControl(false));
          this.chargeForm.get('addFeeFrequency').valueChanges.subscribe((addFeeFrequency) => {
            if (addFeeFrequency) {
              this.chargeForm.addControl('feeFrequency', new UntypedFormControl('', Validators.required));
              this.chargeForm.addControl(
                'feeInterval',
                new UntypedFormControl('', [Validators.required, Validators.pattern('^[1-9]\\d*$')]),
              );
            } else {
              this.chargeForm.removeControl('feeFrequency');
              this.chargeForm.removeControl('feeInterval');
            }
          });
          break;
        case 11: // Weekly Fee
          this.chargeForm.addControl(
            'feeInterval',
            new UntypedFormControl('', [Validators.required, Validators.pattern('^[1-9]\\d*$')]),
          );
          this.repeatEveryLabel = 'Weeks';
          break;
      }
    });
    this.chargeForm.get('currencyCode').valueChanges.subscribe((currencyCode) => {
      this.currencyDecimalPlaces = this.chargesTemplateData.currencyOptions.find(
        (currency: any) => currency.code === currencyCode,
      )?.decimalPlaces;
      if (this.currencyDecimalPlaces === 0) {
        this.chargeForm.get('amount').setValidators([Validators.required, Validators.pattern('^[1-9]\\d*$')]);
      } else if (this.currencyDecimalPlaces !== undefined) {
        this.chargeForm
          .get('amount')
          .setValidators([
            Validators.required,
            Validators.pattern(`^\\s*(?=.*[1-9])\\d*(\\.\\d{1,${this.currencyDecimalPlaces}})?\\s*$`),
          ]);
      } else {
        this.chargeForm
          .get('amount')
          .setValidators([Validators.required, Validators.pattern(/^\s*(?=.*[1-9])\d*(?:\.\d+)?\s*$/)]);
      }
      this.chargeForm.get('amount').updateValueAndValidity();
    });
  }

  /**
   * Submits the charge form and creates charge,
   * if successful redirects to charges.
   */
  submit() {
    if (this.saving || this.saveUncertain) {
      return;
    }
    this.chargeForm.markAllAsTouched();
    if (this.chargeForm.invalid || this.capOrderInvalid) {
      return;
    }
    const chargeFormData = { ...this.chargeForm.getRawValue() };
    chargeFormData.name = chargeFormData.name.trim();
    const locale = this.settingsService.language.code;
    const prevFeeOnMonthDay: Date = this.chargeForm.value.feeOnMonthDay;
    const monthDayFormat = 'dd MMM';
    if (chargeFormData.feeOnMonthDay instanceof Date) {
      chargeFormData.feeOnMonthDay = this.dateUtils.formatDate(prevFeeOnMonthDay, monthDayFormat);
    }
    if (typeof chargeFormData.feeOnMonthDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(chargeFormData.feeOnMonthDay)) {
      const [, month, day] = chargeFormData.feeOnMonthDay.split('-').map(Number);
      chargeFormData.feeOnMonthDay = this.dateUtils.formatDate(new Date(2000, month - 1, day), monthDayFormat);
    }
    const data = {
      ...chargeFormData,
      monthDayFormat,
      locale,
    };
    delete data.addFeeFrequency;
    if (!data.taxGroupId) {
      delete data.taxGroupId;
    }
    if (!data.minCap) {
      delete data.minCap;
    }
    if (!data.maxCap) {
      delete data.maxCap;
    }
    if (!data.incomeAccountId) {
      delete data.incomeAccountId;
    }
    this.saving = true;
    this.error = '';
    const request = this.isEdit
      ? this.productsService.updateCharge(String(this.chargesTemplateData.id), data)
      : this.productsService.createCharge(data);
    request.pipe(finalize(() => (this.saving = false))).subscribe({
      next: (response: any) => {
        if (
          !response?.resourceId ||
          (this.isEdit && Number(response.resourceId) !== Number(this.chargesTemplateData.id))
        ) {
          this.saveUncertain = true;
          this.error = 'The save response could not be confirmed. Check the charge directory before trying again.';
          return;
        }
        this.router.navigate(['../'], { relativeTo: this.route });
      },
      error: (response: any) => {
        if (!response.status || response.status >= 500) {
          this.saveUncertain = true;
          this.error =
            'The save outcome is uncertain. Check the charge directory before trying again; your entries are still shown here.';
          return;
        }
        this.error = formErrorMessage(response, 'Products / Create charge') + ' Your entries are retained.';
      },
    });
  }
}

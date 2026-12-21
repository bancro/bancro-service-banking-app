/** Angular Imports */
import { Component, OnInit, Input, OnChanges, ChangeDetectionStrategy } from '@angular/core';
import { AbstractControl, UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { SettingsService } from 'app/settings/settings.service';

/**
 * Fixed Deposits Terms Step
 */
@Component({
  selector: 'mifosx-fixed-deposit-account-terms-step',
  templateUrl: './fixed-deposit-account-terms-step.component.html',
  styleUrls: ['./fixed-deposit-account-terms-step.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FixedDepositAccountTermsStepComponent implements OnInit, OnChanges {
  /** Fixed deposits account template */
  @Input() fixedDepositsAccountTemplate: any;
  /** Fixed deposits account and product template */
  @Input() fixedDepositsAccountProductTemplate: any;

  /** Minimum date allowed. */
  minDate = new Date(2000, 0, 1);
  /** Maximum date allowed. */
  maxDate = new Date();
  /** Fixed Deposits Account Terms Form */
  fixedDepositAccountTermsForm: UntypedFormGroup;
  /** Interest Compounding Period Type Data */
  interestCompoundingPeriodTypeData: any;
  /** Interest Posting Period Type Data */
  interestPostingPeriodTypeData: any;
  /** Interest Calculation Type Data */
  interestCalculationTypeData: any;
  /** Interest Calculation Days in Year Data */
  interestCalculationDaysInYearTypeData: any;
  /** Period Frequency Type Data */
  periodFrequencyTypeData: any;
  minDepositAmount: number | null = null;
  maxDepositAmount: number | null = null;

  /**
   * @param {FormBuilder} formBuilder Form Builder
   * @param {SettingsService} settingsService Settings Service
   */
  constructor(
    private formBuilder: UntypedFormBuilder,
    private settingsService: SettingsService,
  ) {
    this.createFixedDepositsAccountTermsForm();
  }

  ngOnChanges() {
    if (this.fixedDepositsAccountProductTemplate) {
      this.setOptions();
    }
  }

  ngOnInit() {
    this.maxDate = this.settingsService.businessDate;
    if (this.fixedDepositsAccountTemplate.interestCompoundingPeriodType) {
      this.fixedDepositAccountTermsForm.patchValue({
        interestCompoundingPeriodType: this.fixedDepositsAccountTemplate.interestCompoundingPeriodType.id,
        interestPostingPeriodType: this.fixedDepositsAccountTemplate.interestPostingPeriodType.id,
        interestCalculationType: this.fixedDepositsAccountTemplate.interestCalculationType.id,
        interestCalculationDaysInYearType: this.fixedDepositsAccountTemplate.interestCalculationDaysInYearType.id,
        depositAmount: this.fixedDepositsAccountTemplate.depositAmount,
        depositPeriod: this.fixedDepositsAccountTemplate.depositPeriod,
        depositPeriodFrequencyId: this.fixedDepositsAccountTemplate.depositPeriodFrequency.id,
      });
    }
  }

  /**
   * Creates fixed deposits account terms form.
   */
  createFixedDepositsAccountTermsForm() {
    this.fixedDepositAccountTermsForm = this.formBuilder.group({
      interestCompoundingPeriodType: ['', Validators.required],
      interestPostingPeriodType: ['', Validators.required],
      interestCalculationType: ['', Validators.required],
      interestCalculationDaysInYearType: ['', Validators.required],
      depositAmount: [
        '',
        [
          Validators.required,
          (control: AbstractControl) =>
            control.value != null && Number(control.value) > 0 ? null : { positive: true },
        ],
      ],
      depositPeriod: ['', [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
      depositPeriodFrequencyId: [
        '',
        [
          Validators.required,
          (control: AbstractControl) => ([0, 1, 2, 3].includes(control.value) ? null : { periodUnit: true }),
        ],
      ],
    });
  }

  /**
   * Sets all select dropdown options.
   */
  setOptions() {
    this.interestCompoundingPeriodTypeData =
      this.fixedDepositsAccountProductTemplate.interestCompoundingPeriodTypeOptions;
    this.interestPostingPeriodTypeData = this.fixedDepositsAccountProductTemplate.interestPostingPeriodTypeOptions;
    this.interestCalculationTypeData = this.fixedDepositsAccountProductTemplate.interestCalculationTypeOptions;
    this.interestCalculationDaysInYearTypeData =
      this.fixedDepositsAccountProductTemplate.interestCalculationDaysInYearTypeOptions;
    this.periodFrequencyTypeData = (this.fixedDepositsAccountProductTemplate.periodFrequencyTypeOptions || []).filter(
      (option: any) => [0, 1, 2, 3].includes(option.id),
    );
    this.minDepositAmount = this.fixedDepositsAccountProductTemplate.minDepositAmount ?? null;
    this.maxDepositAmount = this.fixedDepositsAccountProductTemplate.maxDepositAmount ?? null;
    const amount = this.fixedDepositAccountTermsForm.get('depositAmount');
    const validators = [
      Validators.required,
      (control: any) => (control.value != null && Number(control.value) > 0 ? null : { positive: true }),
    ];
    if (this.minDepositAmount !== null) {
      validators.push(Validators.min(this.minDepositAmount));
    }
    if (this.maxDepositAmount !== null) {
      validators.push(Validators.max(this.maxDepositAmount));
    }
    amount.setValidators(validators);
    amount.updateValueAndValidity();
  }

  /**
   * Returns fixed deposits account terms form value.
   */
  get fixedDepositAccountTerms() {
    const fixedDepositAccountTerms = this.fixedDepositAccountTermsForm.value;
    for (const key in fixedDepositAccountTerms) {
      if (fixedDepositAccountTerms[key] === '') {
        delete fixedDepositAccountTerms[key];
      }
    }
    return fixedDepositAccountTerms;
  }
}

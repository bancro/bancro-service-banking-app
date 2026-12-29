import { nonNegative, orderedAmounts } from 'app/core/utils/business-form-validators';
import { Component, OnInit, Input, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'mifosx-recurring-deposit-product-terms-step',
  templateUrl: './recurring-deposit-product-terms-step.component.html',
  styleUrls: ['./recurring-deposit-product-terms-step.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class RecurringDepositProductTermsStepComponent implements OnInit {
  @Input() recurringDepositProductsTemplate: any;

  recurringDepositProductTermsForm: UntypedFormGroup;

  interestCompoundingPeriodTypeData: any;
  interestPostingPeriodTypeData: any;
  interestCalculationTypeData: any;
  interestCalculationDaysInYearTypeData: any;

  constructor(private formBuilder: UntypedFormBuilder) {
    this.createrecurringDepositProductTermsForm();
  }

  ngOnInit() {
    this.interestCompoundingPeriodTypeData = this.recurringDepositProductsTemplate.interestCompoundingPeriodTypeOptions;
    this.interestPostingPeriodTypeData = this.recurringDepositProductsTemplate.interestPostingPeriodTypeOptions;
    this.interestCalculationTypeData = this.recurringDepositProductsTemplate.interestCalculationTypeOptions;
    this.interestCalculationDaysInYearTypeData =
      this.recurringDepositProductsTemplate.interestCalculationDaysInYearTypeOptions;
    if (!(this.recurringDepositProductsTemplate === undefined) && this.recurringDepositProductsTemplate.id) {
      this.recurringDepositProductTermsForm.patchValue({
        minDepositAmount: this.recurringDepositProductsTemplate.minDepositAmount,
        depositAmount: this.recurringDepositProductsTemplate.depositAmount,
        maxDepositAmount: this.recurringDepositProductsTemplate.maxDepositAmount,
      });
    }
    this.recurringDepositProductTermsForm.patchValue({
      interestCompoundingPeriodType: this.recurringDepositProductsTemplate.interestCompoundingPeriodType.id,
      interestPostingPeriodType: this.recurringDepositProductsTemplate.interestPostingPeriodType.id,
      interestCalculationType: this.recurringDepositProductsTemplate.interestCalculationType.id,
      interestCalculationDaysInYearType: this.recurringDepositProductsTemplate.interestCalculationDaysInYearType.id,
    });
  }

  createrecurringDepositProductTermsForm() {
    this.recurringDepositProductTermsForm = this.formBuilder.group({
      minDepositAmount: [''],
      depositAmount: ['', Validators.required],
      maxDepositAmount: [''],
      interestCompoundingPeriodType: ['', Validators.required],
      interestPostingPeriodType: ['', Validators.required],
      interestCalculationType: ['', Validators.required],
      interestCalculationDaysInYearType: ['', Validators.required],
    });
    ['minDepositAmount', 'depositAmount', 'maxDepositAmount'].forEach(
      (name) => this.recurringDepositProductTermsForm.get(name)?.addValidators(nonNegative),
    );
    this.recurringDepositProductTermsForm.addValidators(
      orderedAmounts('minDepositAmount', 'depositAmount', 'maxDepositAmount'),
    );
    this.recurringDepositProductTermsForm.updateValueAndValidity();
  }

  get recurringDepositProductTerms() {
    const recurringDepositProductTerms = this.recurringDepositProductTermsForm.value;
    for (const key in recurringDepositProductTerms) {
      if (recurringDepositProductTerms[key] === '') {
        delete recurringDepositProductTerms[key];
      }
    }
    return recurringDepositProductTerms;
  }
}

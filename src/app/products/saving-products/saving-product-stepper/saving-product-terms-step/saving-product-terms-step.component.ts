import { nonNegative } from 'app/core/utils/business-form-validators';
import { Component, OnInit, Input, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { TooltipPosition } from '@angular/material/tooltip';

@Component({
  selector: 'mifosx-saving-product-terms-step',
  templateUrl: './saving-product-terms-step.component.html',
  styleUrls: ['./saving-product-terms-step.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SavingProductTermsStepComponent implements OnInit {
  @Input() savingProductsTemplate: any;

  savingProductTermsForm: UntypedFormGroup;

  interestCompoundingPeriodTypeData: any;
  interestPostingPeriodTypeData: any;
  interestCalculationTypeData: any;
  interestCalculationDaysInYearTypeData: any;

  constructor(private formBuilder: UntypedFormBuilder) {
    this.createSavingProductTermsForm();
  }

  ngOnInit() {
    this.interestCompoundingPeriodTypeData = this.savingProductsTemplate.interestCompoundingPeriodTypeOptions;
    this.interestPostingPeriodTypeData = this.savingProductsTemplate.interestPostingPeriodTypeOptions;
    this.interestCalculationTypeData = this.savingProductsTemplate.interestCalculationTypeOptions;
    this.interestCalculationDaysInYearTypeData = this.savingProductsTemplate.interestCalculationDaysInYearTypeOptions;

    this.savingProductTermsForm.patchValue({
      nominalAnnualInterestRate: this.savingProductsTemplate.nominalAnnualInterestRate,
      interestCompoundingPeriodType: this.savingProductsTemplate.interestCompoundingPeriodType.id,
      interestPostingPeriodType: this.savingProductsTemplate.interestPostingPeriodType.id,
      interestCalculationType: this.savingProductsTemplate.interestCalculationType.id,
      interestCalculationDaysInYearType: this.savingProductsTemplate.interestCalculationDaysInYearType.id,
    });
  }

  createSavingProductTermsForm() {
    this.savingProductTermsForm = this.formBuilder.group({
      nominalAnnualInterestRate: ['', Validators.required],
      interestCompoundingPeriodType: ['', Validators.required],
      interestPostingPeriodType: ['', Validators.required],
      interestCalculationType: ['', Validators.required],
      interestCalculationDaysInYearType: ['', Validators.required],
    });
    ['nominalAnnualInterestRate'].forEach((name) => this.savingProductTermsForm.get(name)?.addValidators(nonNegative));
    this.savingProductTermsForm.updateValueAndValidity();
  }

  get savingProductTerms() {
    return this.savingProductTermsForm.value;
  }
}

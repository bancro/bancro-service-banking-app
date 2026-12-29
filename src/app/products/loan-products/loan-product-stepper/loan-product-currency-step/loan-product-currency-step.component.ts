import { nonNegative, decimalPlaces } from 'app/core/utils/business-form-validators';
import { Component, OnInit, Input, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { TooltipPosition } from '@angular/material/tooltip';

@Component({
  selector: 'mifosx-loan-product-currency-step',
  templateUrl: './loan-product-currency-step.component.html',
  styleUrls: ['./loan-product-currency-step.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class LoanProductCurrencyStepComponent implements OnInit {
  @Input() loanProductsTemplate: any;

  loanProductCurrencyForm: UntypedFormGroup;

  currencyData: any;

  constructor(private formBuilder: UntypedFormBuilder) {
    this.createLoanProductCurrencyForm();
  }

  ngOnInit() {
    this.currencyData = this.loanProductsTemplate.currencyOptions;
    this.loanProductCurrencyForm.patchValue({
      currencyCode: this.loanProductsTemplate.currency.code || this.currencyData[0].code,
      digitsAfterDecimal: this.loanProductsTemplate.currency.code
        ? this.loanProductsTemplate.currency.decimalPlaces ?? 2
        : this.currencyData[0].decimalPlaces ?? 2,
      inMultiplesOf: this.loanProductsTemplate.currency.inMultiplesOf,
      installmentAmountInMultiplesOf: this.loanProductsTemplate.installmentAmountInMultiplesOf,
    });
  }

  createLoanProductCurrencyForm() {
    this.loanProductCurrencyForm = this.formBuilder.group({
      currencyCode: ['', Validators.required],
      digitsAfterDecimal: [2, Validators.required],
      inMultiplesOf: '',
      installmentAmountInMultiplesOf: '',
    });
    ['inMultiplesOf', 'installmentAmountInMultiplesOf'].forEach(
      (name) => this.loanProductCurrencyForm.get(name)?.addValidators(nonNegative),
    );
    this.loanProductCurrencyForm.get('digitsAfterDecimal')?.addValidators(decimalPlaces);
    this.loanProductCurrencyForm.updateValueAndValidity();
  }

  get loanProductCurrency() {
    return this.loanProductCurrencyForm.value;
  }
}

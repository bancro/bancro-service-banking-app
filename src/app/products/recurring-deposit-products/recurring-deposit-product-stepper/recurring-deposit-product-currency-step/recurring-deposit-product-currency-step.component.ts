import { nonNegative, decimalPlaces } from 'app/core/utils/business-form-validators';
import { Component, OnInit, Input, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'mifosx-recurring-deposit-product-currency-step',
  templateUrl: './recurring-deposit-product-currency-step.component.html',
  styleUrls: ['./recurring-deposit-product-currency-step.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class RecurringDepositProductCurrencyStepComponent implements OnInit {
  @Input() recurringDepositProductsTemplate: any;

  recurringDepositProductCurrencyForm: UntypedFormGroup;

  currencyData: any;

  constructor(private formBuilder: UntypedFormBuilder) {
    this.createrecurringDepositProductCurrencyForm();
  }

  ngOnInit() {
    this.currencyData = this.recurringDepositProductsTemplate.currencyOptions;
    if (!(this.recurringDepositProductsTemplate === undefined) && this.recurringDepositProductsTemplate.id) {
      this.recurringDepositProductCurrencyForm.patchValue({
        currencyCode: this.recurringDepositProductsTemplate.currency.code,
        digitsAfterDecimal: this.recurringDepositProductsTemplate.currency.decimalPlaces,
        inMultiplesOf: this.recurringDepositProductsTemplate.currency.inMultiplesOf,
      });
    } else {
      this.recurringDepositProductCurrencyForm.patchValue({
        currencyCode: this.currencyData[0].code,
        digitsAfterDecimal: 2,
      });
    }
  }

  createrecurringDepositProductCurrencyForm() {
    this.recurringDepositProductCurrencyForm = this.formBuilder.group({
      currencyCode: ['', Validators.required],
      digitsAfterDecimal: ['', Validators.required],
      inMultiplesOf: ['', Validators.required],
    });
    ['inMultiplesOf'].forEach((name) => this.recurringDepositProductCurrencyForm.get(name)?.addValidators(nonNegative));
    this.recurringDepositProductCurrencyForm.get('digitsAfterDecimal')?.addValidators(decimalPlaces);
    this.recurringDepositProductCurrencyForm.updateValueAndValidity();
  }

  get recurringDepositProductCurrency() {
    return this.recurringDepositProductCurrencyForm.value;
  }
}

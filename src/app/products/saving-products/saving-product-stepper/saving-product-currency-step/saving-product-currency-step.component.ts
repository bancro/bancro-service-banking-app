import { nonNegative, decimalPlaces } from 'app/core/utils/business-form-validators';
import { Component, OnInit, Input, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { TooltipPosition } from '@angular/material/tooltip';

@Component({
  selector: 'mifosx-saving-product-currency-step',
  templateUrl: './saving-product-currency-step.component.html',
  styleUrls: ['./saving-product-currency-step.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SavingProductCurrencyStepComponent implements OnInit {
  @Input() savingProductsTemplate: any;

  savingProductCurrencyForm: UntypedFormGroup;

  currencyData: any;

  constructor(private formBuilder: UntypedFormBuilder) {
    this.createSavingProductCurrencyForm();
  }

  ngOnInit() {
    this.currencyData = this.savingProductsTemplate.currencyOptions;

    this.savingProductCurrencyForm.patchValue({
      currencyCode: this.savingProductsTemplate.currency.code || this.currencyData[0].code,
      digitsAfterDecimal: this.savingProductsTemplate.currency.code
        ? this.savingProductsTemplate.currency.decimalPlaces
        : 2,
      inMultiplesOf: this.savingProductsTemplate.currency.inMultiplesOf,
    });
  }

  createSavingProductCurrencyForm() {
    this.savingProductCurrencyForm = this.formBuilder.group({
      currencyCode: ['', Validators.required],
      digitsAfterDecimal: ['', Validators.required],
      inMultiplesOf: ['', Validators.required],
    });
    ['inMultiplesOf'].forEach((name) => this.savingProductCurrencyForm.get(name)?.addValidators(nonNegative));
    this.savingProductCurrencyForm.get('digitsAfterDecimal')?.addValidators(decimalPlaces);
    this.savingProductCurrencyForm.updateValueAndValidity();
  }

  get savingProductCurrency() {
    return this.savingProductCurrencyForm.value;
  }
}

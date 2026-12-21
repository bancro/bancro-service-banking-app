import { Component, OnInit, Input, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';

import { FormfieldBase } from './model/formfield-base';
import { SelectBase } from './model/select-base';

@Component({
  selector: 'mifosx-formfield',
  templateUrl: './formfield.component.html',
  styleUrls: ['./formfield.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FormfieldComponent implements OnInit {
  @Input() form: UntypedFormGroup;
  @Input() formfield: FormfieldBase;

  constructor() {}

  ngOnInit() {}

  get isAmountInput(): boolean {
    return (
      this.formfield.controlType === 'input' &&
      /^(amount|transactionAmount|principalAmount|interestAmount|taxAmount|depositAmount|principal|approvedLoanAmount|transferAmount|feeAmount)$/i.test(
        this.formfield.controlName,
      )
    );
  }

  get isAccountSelect(): boolean {
    if (this.formfield.controlType !== 'select') {
      return false;
    }
    return (
      /(?:accountid|savingsid|loanid)$/i.test(this.formfield.controlName) ||
      ((this.formfield as SelectBase).options?.data || []).some(
        (option: any) => option.glCode || option.accountNo || option.accountNumber,
      )
    );
  }
}

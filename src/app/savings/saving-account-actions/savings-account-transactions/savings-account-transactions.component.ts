import { formErrorMessage } from 'app/core/http/request-error-message';
import { finalize } from 'rxjs/operators';
/** Angular Imports */
import { Component, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, Validators, UntypedFormControl } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';

/** Custom Services */
import { SavingsService } from '../../savings.service';
import { SettingsService } from 'app/settings/settings.service';
import { Dates } from 'app/core/utils/dates';

/**
 * Create savings account transactions component.
 */
@Component({
  selector: 'mifosx-savings-transactions',
  templateUrl: './savings-account-transactions.component.html',
  styleUrls: ['./savings-account-transactions.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SavingsAccountTransactionsComponent implements OnInit {
  submitting = false;
  submitted = false;
  submitError = '';

  @Input() currencyCode: string;

  /** Minimum Due Date allowed. */
  minDate = new Date(2000, 0, 1);
  /** Maximum Due Date allowed. */
  maxDate = new Date();
  /** Savings account transaction form. */
  savingAccountTransactionForm: UntypedFormGroup;
  /** savings account transaction payment options. */
  paymentTypeOptions: {
    id: number;
    name: string;
    description: string;
    isCashPayment: boolean;
    position: number;
  }[];
  /** Flag to enable payment details fields. */
  addPaymentDetailsFlag: Boolean = false;
  /** transaction type flag to render required UI */
  transactionType: Record<string, boolean> = { deposit: false, withdrawal: false };
  /** transaction command for submit request */
  transactionCommand: string;
  /** saving account's Id */
  savingAccountId: string;

  /**
   * Retrieves the Saving Account transaction template data from `resolve`.
   * @param {FormBuilder} formBuilder Form Builder.
   * @param {SavingsService} savingsService Savings Service.
   * @param {ActivatedRoute} route Activated Route.
   * @param {Dates} dateUtils Date Utils.
   * @param {Router} router Router for navigation.
   * @param {SettingsService} settingsService Settings Service
   */
  constructor(
    private formBuilder: UntypedFormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private dateUtils: Dates,
    private savingsService: SavingsService,
    private settingsService: SettingsService,
  ) {
    this.route.data.subscribe((data: { savingsAccountActionData: any }) => {
      this.paymentTypeOptions = data.savingsAccountActionData.paymentTypeOptions;
    });
    this.transactionCommand = this.route.snapshot.params['name'].toLowerCase();
    this.transactionType[this.transactionCommand] = true;
    this.savingAccountId = this.route.snapshot.params['savingAccountId'];
  }

  /**
   * Creates the Saving account transaction form when component loads.
   */
  ngOnInit() {
    this.maxDate = this.settingsService.businessDate;
    this.createSavingAccountTransactionForm();
  }

  /**
   * Method to create the Saving Account Transaction Form.
   */
  createSavingAccountTransactionForm() {
    this.savingAccountTransactionForm = this.formBuilder.group({
      transactionDate: [this.settingsService.businessDate, Validators.required],
      transactionAmount: [null, [Validators.required, Validators.min(0.00000001)]],
      paymentTypeId: ['', Validators.required],
      note: [''],
    });
  }

  get selectedPaymentTypeName(): string {
    const selected = (this.paymentTypeOptions || []).find(
      (option) => option.id === this.savingAccountTransactionForm.value.paymentTypeId,
    );
    return selected ? selected.name : 'Choose a payment type';
  }

  /**
   * Method to add payment detail fields to the UI.
   */
  addPaymentDetails() {
    this.addPaymentDetailsFlag = !this.addPaymentDetailsFlag;
    if (this.addPaymentDetailsFlag) {
      this.savingAccountTransactionForm.addControl('accountNumber', new UntypedFormControl(''));
      this.savingAccountTransactionForm.addControl('checkNumber', new UntypedFormControl(''));
      this.savingAccountTransactionForm.addControl('routingCode', new UntypedFormControl(''));
      this.savingAccountTransactionForm.addControl('receiptNumber', new UntypedFormControl(''));
      this.savingAccountTransactionForm.addControl('bankNumber', new UntypedFormControl(''));
    } else {
      this.savingAccountTransactionForm.removeControl('accountNumber');
      this.savingAccountTransactionForm.removeControl('checkNumber');
      this.savingAccountTransactionForm.removeControl('routingCode');
      this.savingAccountTransactionForm.removeControl('receiptNumber');
      this.savingAccountTransactionForm.removeControl('bankNumber');
    }
  }

  /**
   * Method to submit the transaction details.
   */
  submit() {
    if (this.submitting || this.submitted || this.savingAccountTransactionForm.invalid) {
      this.savingAccountTransactionForm.markAllAsTouched();
      return;
    }
    this.submitting = true;
    this.submitError = '';
    const savingAccountTransactionFormData = { ...this.savingAccountTransactionForm.value };
    const locale = this.settingsService.language.code;
    const dateFormat = this.settingsService.dateFormat;
    const prevTransactionDate: Date = this.savingAccountTransactionForm.value.transactionDate;
    if (savingAccountTransactionFormData.transactionDate instanceof Date) {
      savingAccountTransactionFormData.transactionDate = this.dateUtils.formatDate(prevTransactionDate, dateFormat);
    }
    const data = {
      ...savingAccountTransactionFormData,
      dateFormat,
      locale,
    };
    this.savingsService
      .executeSavingsAccountTransactionsCommand(this.savingAccountId, this.transactionCommand, data)
      .pipe(finalize(() => (this.submitting = false)))
      .subscribe(
        (res) => {
          this.submitted = true;
          this.router.navigate(['../../transactions'], { relativeTo: this.route });
        },
        (error) => {
          this.submitError =
            formErrorMessage(error, `Savings ${this.transactionType.withdrawal ? 'withdrawal' : 'deposit'}`) +
            ' Your entered information has been kept.';
        },
      );
  }
}

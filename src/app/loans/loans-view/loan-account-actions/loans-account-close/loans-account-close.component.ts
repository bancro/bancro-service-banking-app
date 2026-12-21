/** Angular Imports */
import { Component, OnInit, Input, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { LoansService } from 'app/loans/loans.service';

/** Custom Services */
import { SettingsService } from 'app/settings/settings.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Dates } from 'app/core/utils/dates';

@Component({
  selector: 'mifosx-loans-account-close',
  templateUrl: './loans-account-close.component.html',
  styleUrls: ['./loans-account-close.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class LoansAccountCloseComponent implements OnInit {
  @Input() dataObject: any;

  /** Close form. */
  closeLoanForm: UntypedFormGroup;
  /** Loan Id */
  loanId: any;
  submitting = false;
  actionError = '';
  /** Minimum Date allowed. */
  minDate = new Date(2000, 0, 1);
  /** Maximum Date allowed. */
  maxDate = new Date();

  /**
   * @param {FormBuilder} formBuilder Form Builder.
   * @param {LoansService} systemService Loan Service.
   * @param {ActivatedRoute} route Activated Route.
   * @param {Router} router Router for navigation.
   * @param {SettingsService} settingsService Settings Service
   */
  constructor(
    private formBuilder: UntypedFormBuilder,
    private loanService: LoansService,
    private route: ActivatedRoute,
    private router: Router,
    private dateUtils: Dates,
    private settingsService: SettingsService,
    private snackBar: MatSnackBar,
  ) {
    this.loanId = this.route.snapshot.params['loanId'];
  }

  /**
   * Creates the close form.
   */
  ngOnInit() {
    this.maxDate = this.settingsService.businessDate;
    this.createCloseForm();
  }

  /**
   * Creates the create close form.
   */
  createCloseForm() {
    this.closeLoanForm = this.formBuilder.group({
      transactionDate: [new Date(this.dataObject.date) || new Date(), Validators.required],
      note: [],
    });
  }

  /**
   * Submits the close form and creates a close,
   * if successful redirects to view created close.
   */
  submit() {
    if (this.submitting) {
      return;
    }
    if (this.closeLoanForm.invalid) {
      this.closeLoanForm.markAllAsTouched();
      return;
    }
    const closeLoanFormData = { ...this.closeLoanForm.value };
    const locale = this.settingsService.language.code;
    const dateFormat = this.settingsService.dateFormat;
    const preTransactionDate = this.closeLoanForm.value.transactionDate;
    if (closeLoanFormData.transactionDate instanceof Date) {
      closeLoanFormData.transactionDate = this.dateUtils.formatDate(preTransactionDate, dateFormat);
    }
    const data = {
      ...closeLoanFormData,
      dateFormat,
      locale,
    };
    this.submitting = true;
    this.actionError = '';
    this.loanService.submitLoanActionButton(this.loanId, data, 'close').subscribe({
      next: (response: any) => {
        this.submitting = false;
        this.snackBar.open(
          response?.resourceId && !response?.rollbackTransaction
            ? 'Close loan completed.'
            : 'Close loan submitted for approval.',
          'Close',
          { duration: 5000 },
        );
        this.router.navigate(['../../general'], { relativeTo: this.route });
      },
      error: (failure: any) => {
        this.submitting = false;
        const errors = failure?.error?.errors || [];
        const latestDate = errors.some(
          (item: any) =>
            item.userMessageGlobalisationCode ===
            'error.msg.loan.close.loan.must.occur.on.or.after.latest.transaction.date',
        );
        const outstanding = errors.some(
          (item: any) => item.userMessageGlobalisationCode === 'error.msg.loan.close.loan.has.money.outstanding',
        );
        const fields = errors.map((item: any) => item.parameterName).filter((field: string) => field && field !== 'id');
        if (latestDate || outstanding) {
          this.actionError =
            'Loans / Close loan: ' +
            (latestDate
              ? 'Closed On — choose a date after the latest transaction date, within the current business date.'
              : 'Outstanding balance — settle the remaining amount or use an authorised write-off before closing.') +
            ' Your entries have been retained.';
          return;
        }
        this.actionError =
          'Loans / Close loan: Unable to close this account. Check the outstanding balance and closure date' +
          (fields.length ? ' (' + fields.join(', ') + ')' : '') +
          '. Your entries have been retained.';
      },
    });
  }
}

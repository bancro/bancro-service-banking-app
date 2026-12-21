import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { Component, OnInit, Input, OnDestroy, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { LoansService } from 'app/loans/loans.service';
import { UntypedFormBuilder, UntypedFormGroup, Validators, UntypedFormControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

/** Custom Services */
import { SettingsService } from 'app/settings/settings.service';
import { Dates } from 'app/core/utils/dates';

@Component({
  selector: 'mifosx-loan-reschedule',
  templateUrl: './loan-reschedule.component.html',
  styleUrls: ['./loan-reschedule.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class LoanRescheduleComponent implements OnInit, OnDestroy {
  @Input() dataObject: any;
  @Output() savingChange = new EventEmitter<boolean>();
  isSubmitting = false;
  submitError = '';
  private readonly destroyed = new Subject<void>();

  loanId: any;
  rescheduleLoanForm: UntypedFormGroup;

  /** Minimum Date allowed. */
  minDate = new Date(2000, 0, 1);
  /** Maximum Date allowed. */
  maxDate = new Date();
  codes: any;

  changeRepaymentDate = new UntypedFormControl(false);
  introduceGracePeriods = new UntypedFormControl(false);
  extendRepaymentPeriod = new UntypedFormControl(false);
  adjustinterestrates = new UntypedFormControl(false);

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
  ) {
    this.loanId = this.route.snapshot.params['loanId'];
  }

  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }

  ngOnInit() {
    this.maxDate = this.settingsService.businessDate;
    this.codes = this.dataObject.rescheduleReasons;
    this.setRescheduleLoanForm();
  }

  setRescheduleLoanForm() {
    this.rescheduleLoanForm = this.formBuilder.group({
      rescheduleFromDate: [new Date(), Validators.required],
      rescheduleReasonId: ['', Validators.required],
      submittedOnDate: [new Date(), Validators.required],
      rescheduleReasonComment: [''],
      adjustedDueDate: [''],
      graceOnPrincipal: [''],
      graceOnInterest: [''],
      extraTerms: [''],
      newInterestRate: [''],
    });
  }

  submit() {
    if (this.isSubmitting) {
      return;
    }
    this.rescheduleLoanForm.markAllAsTouched();
    if (this.rescheduleLoanForm.invalid) {
      return;
    }
    this.submitError = '';
    this.setSaving(true);
    const rescheduleLoanFormData = { ...this.rescheduleLoanForm.value };
    const locale = this.settingsService.language.code;
    const dateFormat = this.settingsService.dateFormat;
    const prevRescheduleFromDate = this.rescheduleLoanForm.value.rescheduleFromDate;
    const prevAdjustedDueDate = this.rescheduleLoanForm.value.adjustedDueDate;
    const prevSubmittedOnDate = this.rescheduleLoanForm.value.submittedOnDate;
    if (prevRescheduleFromDate instanceof Date) {
      rescheduleLoanFormData.rescheduleFromDate = this.dateUtils.formatDate(prevRescheduleFromDate, dateFormat);
    }
    if (prevAdjustedDueDate instanceof Date) {
      rescheduleLoanFormData.adjustedDueDate = this.dateUtils.formatDate(prevAdjustedDueDate, dateFormat);
    }
    if (prevSubmittedOnDate instanceof Date) {
      rescheduleLoanFormData.submittedOnDate = this.dateUtils.formatDate(prevSubmittedOnDate, dateFormat);
    }
    const data = {
      ...rescheduleLoanFormData,
      dateFormat,
      locale,
    };
    data.loanId = this.loanId;
    this.loanService
      .submitRescheduleData(data)
      .pipe(
        takeUntil(this.destroyed),
        finalize(() => this.setSaving(false)),
      )
      .subscribe({
        next: () => this.router.navigate(['../../general'], { relativeTo: this.route }),
        error: () =>
          (this.submitError =
            'The reschedule request could not be confirmed. Your details are retained. Check Loan Reschedules before trying again.'),
      });
  }
  private setSaving(value: boolean): void {
    this.isSubmitting = value;
    this.savingChange.emit(value);
  }
}

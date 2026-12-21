import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { AbstractControl, UntypedFormBuilder, UntypedFormGroup, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { Dates } from 'app/core/utils/dates';
import { SettingsService } from 'app/settings/settings.service';

@Component({
  selector: 'mifosx-export-transactions',
  templateUrl: './export-transactions.component.html',
  styleUrls: ['./export-transactions.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ExportTransactionsComponent implements OnInit, OnDestroy {
  minDate = '2000-01-01';
  maxDate: string;
  transactionsReportForm: UntypedFormGroup;
  dataObject: any;
  loansAccountId: string;
  private loanData: any;
  private filtersSubscription: Subscription;

  constructor(
    private formBuilder: UntypedFormBuilder,
    private dateUtils: Dates,
    private route: ActivatedRoute,
    private settingsService: SettingsService,
  ) {
    this.loanData = this.route.parent?.parent?.snapshot.data.loanDetailsData;
    this.loansAccountId = this.loanData?.accountNo == null ? '' : String(this.loanData.accountNo);
  }

  ngOnInit() {
    this.maxDate = this.dateUtils.formatDate(this.settingsService.businessDate, Dates.DEFAULT_DATEFORMAT);
    const disbursed = this.loanData?.timeline?.actualDisbursementDate;
    const from = disbursed
      ? this.dateUtils.formatDate(this.dateUtils.parseDate(disbursed), Dates.DEFAULT_DATEFORMAT)
      : '';
    this.transactionsReportForm = this.formBuilder.group(
      {
        fromDate: [from, Validators.required],
        toDate: [this.maxDate, Validators.required],
      },
      { validators: (control: AbstractControl) => this.validateDateRange(control) },
    );
    this.filtersSubscription = this.transactionsReportForm.valueChanges.subscribe(() => {
      this.dataObject = null;
    });
  }

  ngOnDestroy() {
    this.filtersSubscription?.unsubscribe();
  }

  get dateRangeError(): string {
    const form = this.transactionsReportForm;
    return form?.dirty || form?.touched ? form.errors?.dateRange || '' : '';
  }

  private validateDateRange(control: AbstractControl): ValidationErrors | null {
    const { fromDate, toDate } = control.value;
    if (!fromDate || !toDate) {
      return null;
    }
    const validDate = (value: string) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
      }
      const parsed = new Date(value + 'T00:00:00Z');
      return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
    };
    let message = '';
    if (!validDate(fromDate) || !validDate(toDate)) {
      message = 'Enter valid start and end dates.';
    } else if (fromDate > toDate) {
      message = 'Choose an end date on or after the start date.';
    } else if (fromDate < this.minDate || toDate > this.maxDate) {
      message = 'Choose dates between 1 January 2000 and the current business date.';
    }
    return message ? { dateRange: message } : null;
  }

  generate() {
    this.dataObject = null;
    if (!this.loansAccountId || this.transactionsReportForm.invalid) {
      this.transactionsReportForm.markAllAsTouched();
      return;
    }
    const from = this.transactionsReportForm.value.fromDate;
    const to = this.transactionsReportForm.value.toDate;
    this.dataObject = {
      report: { name: 'Client Loan Account Schedule', type: 'Bancro' },
      formData: {
        R_selectloan: this.loansAccountId,
        R_startdate: from,
        R_enddate: to,
      },
      decimalChoice: 2,
    };
  }
}

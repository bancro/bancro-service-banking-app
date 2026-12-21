import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Dates } from 'app/core/utils/dates';
import { SettingsService } from 'app/settings/settings.service';

@Component({
  selector: 'mifosx-export-transactions',
  templateUrl: './export-transactions.component.html',
  styleUrls: ['./export-transactions.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ExportTransactionsComponent implements OnInit {
  minDate = new Date(2000, 0, 1);
  maxDate = new Date();
  transactionsReportForm: any;
  dataObject: any;
  dateRangeError = '';
  savingsAccountId: string;

  constructor(
    private formBuilder: UntypedFormBuilder,
    private dateUtils: Dates,
    private route: ActivatedRoute,
    private settingsService: SettingsService,
  ) {
    this.savingsAccountId = String(this.route.parent.parent.snapshot.data.savingsAccountData.accountNo);
  }

  ngOnInit() {
    this.maxDate = this.settingsService.businessDate;
    this.transactionsReportForm = this.formBuilder.group({
      fromDate: ['', Validators.required],
      toDate: [this.settingsService.businessDate, Validators.required],
    });
  }

  generate() {
    this.dateRangeError = '';
    if (this.transactionsReportForm.invalid) {
      this.transactionsReportForm.markAllAsTouched();
      return;
    }
    const from = this.transactionsReportForm.value.fromDate;
    const to = this.transactionsReportForm.value.toDate;
    if (from > to) {
      this.dateRangeError = 'Choose an end date on or after the start date.';
      return;
    }
    this.dataObject = {
      report: { name: 'Client Saving Transactions', type: 'Bancro' },
      formData: {
        R_accountno: this.savingsAccountId,
        R_startdate: this.dateUtils.formatDate(from, Dates.DEFAULT_DATEFORMAT),
        R_enddate: this.dateUtils.formatDate(to, Dates.DEFAULT_DATEFORMAT),
      },
      decimalChoice: 2,
    };
  }
}

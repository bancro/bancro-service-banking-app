import { finalize } from 'rxjs/operators';
/** Angular Imports */
import { Component, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';

/** Custom Services */
import { SystemService } from 'app/system/system.service';

/** Custom Components */
import { ReportParameterDialogComponent } from '../report-parameter-dialog/report-parameter-dialog.component';
import { DeleteDialogComponent } from 'app/shared/delete-dialog/delete-dialog.component';

/**
 * Edit Report Component.
 */
@Component({
  selector: 'mifosx-edit-report',
  templateUrl: './edit-report.component.html',
  styleUrls: ['./edit-report.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditReportComponent implements OnInit {
  /** Report Data. */
  reportData: any;
  /** Report Template Data. */
  reportTemplateData: any;
  /** Report Parameters Data. */
  reportParametersData: any[] = [];
  /** Data passed to dialog. */
  dataForDialog: { allowedParameters: any[]; parameterName: string; reportParameterName: string } = {
    allowedParameters: undefined,
    parameterName: undefined,
    reportParameterName: undefined,
  };
  saving = false;
  saveError = '';
  pendingCommandId: number | null = null;

  /** Report Form. */
  reportForm: UntypedFormGroup;
  /** Columns to be displayed in report parameters table. */
  displayedColumns: string[] = ['parameterName', 'parameterNamePassed', 'actions'];
  /** Data source for report parameters table. */
  dataSource: MatTableDataSource<any>;
  /** Boolean to check if report parameters data is changed or not. */
  isReportParametersChanged: Boolean = false;

  reportCategoryTypeOptions: string[] = ['Client', 'Loan', 'Savings', 'Fund', 'Accounting'];

  /** Paginator for report parameters table. */
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  /** Sorter for report parameters table. */
  @ViewChild(MatSort, { static: true }) sort: MatSort;

  /**
   * Retrieves the report and report template data from `resolve`.
   * @param {FormBuilder} formBuilder Form Builder.
   * @param {SystemService} systemService System Service.
   * @param {ActivatedRoute} route Activated Route.
   * @param {Router} router Router for navigation.
   * @param {MatDialog} dialog Dialog Reference.
   */
  constructor(
    private formBuilder: UntypedFormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private systemService: SystemService,
    private dialog: MatDialog,
  ) {
    this.route.data.subscribe((data: { report: any; reportTemplate: any }) => {
      this.reportData = data.report;
      this.reportParametersData = (data.report.reportParameters || []).map((parameter: any) => ({ ...parameter }));
      this.reportTemplateData = data.reportTemplate;
      this.dataForDialog.allowedParameters = this.reportData.allowedParameters;
    });
  }

  /**
   * Creates the report form.
   */
  ngOnInit() {
    this.createReportForm();
    this.setReportParameters();
    this.toggleVisibility();
  }

  /**
   * Initializes the data source, paginator and sorter for report parameters table.
   */
  setReportParameters() {
    this.dataSource = new MatTableDataSource(this.reportParametersData);
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  /**
   * Creates and sets the report form.
   */
  createReportForm() {
    this.reportForm = this.formBuilder.group({
      reportName: [{ value: this.reportData.reportName, disabled: this.reportData.coreReport }, Validators.required],
      reportCategory: [
        {
          value: this.reportData.reportCategory ? this.reportData.reportCategory : '',
          disabled: this.reportData.coreReport,
        },
      ],
      description: [
        { value: this.reportData.description ? this.reportData.description : '', disabled: this.reportData.coreReport },
      ],
      reportType: [{ value: this.reportData.reportType, disabled: this.reportData.coreReport }, Validators.required],
      reportSubType: [
        {
          value: this.reportData.reportSubType ? this.reportData.reportSubType : '',
          disabled: this.reportData.reportType !== 'Chart' || this.reportData.coreReport,
        },
      ],
      useReport: [this.reportData.useReport ? this.reportData.useReport : false],
      reportSql: [{ value: this.reportData.reportSql, disabled: this.reportData.coreReport }, Validators.required],
    });
  }

  /**
   * Adds a new report parameter.
   */
  addReportParameter() {
    if (this.reportData.coreReport || this.saving || this.pendingCommandId) {
      return;
    }
    this.dataForDialog.parameterName = undefined;
    this.dataForDialog.reportParameterName = undefined;
    const addReportParameterDialogRef = this.dialog.open(ReportParameterDialogComponent, {
      data: { ...this.dataForDialog },
      width: '560px',
      maxWidth: 'calc(100vw - 32px)',
    });
    addReportParameterDialogRef.afterClosed().subscribe((response: any) => {
      const allowed = this.reportTemplateData.allowedParameters.find(
        (option: any) => option.id === response?.parameterName,
      );
      if (allowed) {
        this.reportParametersData.push({
          id: '',
          parameterName: allowed.parameterName,
          parameterId: response.parameterName,
          reportParameterName: response.reportParameterName ? response.reportParameterName : undefined,
        });
        this.dataSource.data = [...this.reportParametersData];
        this.isReportParametersChanged = true;
      }
    });
  }

  /**
   * Edits report parameter.
   * @param {any} reportParameter Report Parameter.
   */
  editReportParameter(reportParameter: any) {
    if (this.reportData.coreReport || this.saving || this.pendingCommandId) {
      return;
    }
    this.dataForDialog.parameterName = reportParameter.parameterId;
    this.dataForDialog.reportParameterName = reportParameter.reportParameterName;
    const editReportParameterDialogRef = this.dialog.open(ReportParameterDialogComponent, {
      data: { ...this.dataForDialog },
      width: '560px',
      maxWidth: 'calc(100vw - 32px)',
    });
    editReportParameterDialogRef.afterClosed().subscribe((response: any) => {
      const allowed = this.reportTemplateData.allowedParameters.find(
        (option: any) => option.id === response?.parameterName,
      );
      if (allowed && this.reportParametersData.includes(reportParameter)) {
        this.reportParametersData[this.reportParametersData.indexOf(reportParameter)] = {
          id: reportParameter.id,
          parameterName: allowed.parameterName,
          parameterId: response.parameterName,
          reportParameterName: response.reportParameterName,
        };
        this.dataSource.data = [...this.reportParametersData];
        this.isReportParametersChanged = true;
      }
    });
  }

  /**
   * Deletes the report parameter.
   * @param {any} reportParameter Report Parameter.
   */
  deleteReportParameter(reportParameter: any) {
    if (this.reportData.coreReport || this.saving || this.pendingCommandId) {
      return;
    }
    const deleteReportDialogRef = this.dialog.open(DeleteDialogComponent, {
      data: { deleteContext: `report parameter ${reportParameter.parameterName}` },
    });
    deleteReportDialogRef.afterClosed().subscribe((response: any) => {
      if (response?.delete === true && this.reportParametersData.includes(reportParameter)) {
        this.reportParametersData.splice(this.reportParametersData.indexOf(reportParameter), 1);
        this.dataSource.data = [...this.reportParametersData];
        this.isReportParametersChanged = true;
      }
    });
  }

  /**
   * Toggles the visibility status of Report Sub Type dropdown.
   */
  toggleVisibility() {
    this.reportForm.get('reportType').valueChanges.subscribe((type) => {
      switch (type) {
        case 'Chart':
          this.reportForm.get('reportSubType').enable();
          this.reportForm.get('reportSql').enable();
          break;
        default:
          this.reportForm.get('reportSql').enable();
          this.reportForm.get('reportSubType').disable();
      }
    });
  }

  /**
   * Submits the report form and updates report,
   * if successful redirects to view updated report.
   */
  submit() {
    if (this.saving || this.pendingCommandId) {
      return;
    }
    if (this.reportForm.invalid) {
      this.reportForm.markAllAsTouched();
      return;
    }
    const payload = { ...this.reportForm.value };
    if (!this.reportData.coreReport) {
      payload.reportParameters = this.reportParametersData.map(({ parameterName, ...parameter }) => ({ ...parameter }));
    }
    this.saving = true;
    this.saveError = '';
    this.systemService
      .updateReport(this.reportData.id, payload)
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: (response: any) => {
          if (response?.resourceId) {
            this.router.navigate(['../'], { relativeTo: this.route });
          } else if (response?.commandId) {
            this.pendingCommandId = response.commandId;
          } else {
            this.saveError = 'Save could not be confirmed. Refresh the report list before trying again.';
          }
        },
        error: () => (this.saveError = 'The report could not be saved. Your entered values have been retained.'),
      });
  }
}

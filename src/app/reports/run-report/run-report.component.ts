/** Angular Imports */
import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { Subscription } from 'rxjs';
import { finalize, timeout } from 'rxjs/operators';
import { ActivatedRoute } from '@angular/router';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';

/** Custom Services */
import { ReportsService } from '../reports.service';
import { SettingsService } from 'app/settings/settings.service';

/** Custom Models */
import { ReportParameter } from '../common-models/report-parameter.model';
import { SelectOption } from '../common-models/select-option.model';
import { Dates } from 'app/core/utils/dates';
import { GlobalConfiguration } from 'app/system/configurations/global-configurations-tab/configuration.model';
import { ProgressBarService } from 'app/core/progress-bar/progress-bar.service';

/**
 * Run report component.
 */
@Component({
  selector: 'mifosx-run-report',
  templateUrl: './run-report.component.html',
  styleUrls: ['./run-report.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class RunReportComponent implements OnInit, OnDestroy {
  /** Minimum date allowed. */
  minDate = new Date(2000, 0, 1);
  /** Maximum date allowed. */
  maxDate = new Date();

  /** Contains report specifications i.e: name, type and id */
  report: any = {};
  /** Formatted data post labeling of report parameters fetched from API */
  paramData: ReportParameter[] = [];
  /** Array of all parent parameters */
  parentParameters: any[] = [];
  /** Data to be passed on to component selectors */
  dataObject: any;

  /** Initializes new form group eportForm */
  reportForm = new UntypedFormGroup({});
  /** Static Form control for decimal places in output */
  decimalChoice = new UntypedFormControl();

  /** Toggles Report form */
  isCollapsed = false;
  /** Toggles  Table output. */
  hideTable = true;
  /** Toggles Chart output */
  hideChart = true;
  /** Report uses dates */
  reportUsesDates = false;
  exportToS3Allowed = false;
  reportToBeExportedInRepository: any;
  exportToS3Repository: string;
  parameterError = '';
  loadingParameters = 0;
  private formSubscriptions = new Subscription();
  private optionRequests = new Map<string, Subscription>();
  showAdvancedFilters = false;

  get visibleParameters(): ReportParameter[] {
    return this.paramData.filter((param) => param.displayType !== 'none');
  }
  get hasAdvancedFilters(): boolean {
    return this.paramData.some((param) => param.advanced);
  }

  isLoanAgeFilter(param: ReportParameter): boolean {
    return this.report.name === 'Active Loan Clients' && ['cycleX', 'cycleY'].includes(param.variable);
  }

  isAccountFilter(param: ReportParameter): boolean {
    const description = `${param.name} ${param.variable} ${param.label}`;
    return /account|ledger|\bgl\b/i.test(description) && !/type|status|usage/i.test(description);
  }

  /**
   * Fetches report specifications from route params and retrieves report parameters data from `resolve`.
   * @param {ActivatedRoute} route ActivatedRoute.
   * @param {ReportsService} reportsService ReportsService
   * @param {SettingsService} settingsService Settings Service
   * @param {Dates} dateUtils Date Utils
   */
  constructor(
    private route: ActivatedRoute,
    private reportsService: ReportsService,
    private settingsService: SettingsService,
    private dateUtils: Dates,
    private progressBarService: ProgressBarService,
  ) {
    this.report.name = this.route.snapshot.params['name'];
    const catalog = this.route.snapshot.data?.['reports'] || this.route.parent?.snapshot.data['reports'] || [];
    const registeredReport = catalog.find((entry: any) => entry.reportName === this.report.name);
    this.route.queryParams.subscribe((queryParams: { type: any; id: any }) => {
      this.report.type = registeredReport?.reportType || queryParams.type;
      this.report.id = registeredReport?.id || queryParams.id;
    });
    this.route.data.subscribe((data: { reportParameters: ReportParameter[]; configurations: any }) => {
      this.paramData = data.reportParameters;
      if (this.isTableReport()) {
        data.configurations.globalConfiguration.forEach((config: GlobalConfiguration) => {
          if (config.name === 'report-export-s3-folder-name') {
            this.exportToS3Allowed = config.enabled;
            this.exportToS3Repository = config.stringValue;
          }
        });
      }
    });
  }

  isTableReport(): boolean {
    return this.report.type === 'Table' || this.report.type === 'Bancro';
  }

  /**
   * Creates and sets the run report form.
   */
  ngOnInit() {
    this.maxDate = this.settingsService.maxAllowedDate;
    this.createRunReportForm();
  }

  /**
   * Establishes form controls for Report Parameter's name attribute,
   * Fetches dropdown options and builds child dependencies.
   */
  createRunReportForm() {
    // Create every control before fetching options: synchronous/default selections
    // must not outrun the child subscriptions or hide required child filters.
    this.paramData.forEach((param) => {
      param.childParameters = [];
      if (this.isLoanAgeFilter(param)) {
        param.optional = true;
        param.advanced = true;
        param.label =
          param.variable === 'cycleX' ? 'Minimum days since disbursement' : 'Maximum days since disbursement';
        param.helpText =
          param.variable === 'cycleX' ? 'Leave blank to start from day zero.' : 'Leave blank for no upper limit.';
      }
      const validators = param.displayType === 'none' || param.optional ? [] : [Validators.required];
      if (param.displayType === 'text' && ['number', 'integer'].includes(param.formatType)) {
        validators.push(Validators.pattern(this.isLoanAgeFilter(param) ? /^\d+$/ : /^-?\d+(\.\d+)?$/));
      }
      this.reportForm.addControl(
        param.name,
        new UntypedFormControl(
          param.displayType === 'none'
            ? param.defaultVal
            : param.displayType === 'text' && !param.optional && param.defaultVal !== 'n/a'
            ? param.defaultVal || ''
            : '',
          validators,
        ),
      );
    });
    if (this.report.name === 'Active Loan Clients') {
      this.reportForm.setValidators((group) => {
        const minimum = this.paramData.find((param) => param.variable === 'cycleX');
        const maximum = this.paramData.find((param) => param.variable === 'cycleY');
        const min = minimum && group.get(minimum.name)?.value;
        const max = maximum && group.get(maximum.name)?.value;
        return max !== '' && max != null && Number(max) < Number(min || 0) ? { loanAgeRange: true } : null;
      });
    }
    this.paramData.forEach((param: ReportParameter) => {
      if (param.parentParameterName) {
        const parent: ReportParameter = this.paramData.find((entry: any) => entry.name === param.parentParameterName);
        if (parent) {
          parent.childParameters.push(param);
          this.updateParentParameters(parent);
        } else {
          this.parameterError = `Missing parent filter for ${param.label}.`;
        }
      }
    });
    if (this.exportToS3Allowed) {
      this.reportForm.addControl('exportOutputToS3', new UntypedFormControl(false));
    }
    this.decimalChoice.patchValue('2');
    this.setChildControls();
    this.paramData
      .filter((param) => !param.parentParameterName && param.displayType === 'select')
      .forEach((param) => this.fetchSelectOptions(param, param.name));
  }

  /**
   * Updates the array of parent parameters.
   * @param {ReportParameter} parent Parent report parameter
   */
  updateParentParameters(parent: ReportParameter) {
    const parentNames = this.parentParameters.map((parameter) => parameter.name);
    if (!parentNames.includes(parent.name)) {
      // Parent's first child.
      this.parentParameters.push(parent);
    } else {
      // Parent already has a child
      const index = parentNames.indexOf(parent.name);
      this.parentParameters[index] = parent;
    }
  }

  /**
   * Subscribes to changes in parent parameters value, builds child parameter vis-a-vis parent's value.
   */
  setChildControls() {
    this.parentParameters.forEach((param: ReportParameter) => {
      this.formSubscriptions.add(
        this.reportForm.get(param.name).valueChanges.subscribe((option: any) => {
          param.childParameters.forEach((child: ReportParameter) => {
            this.optionRequests.get(child.name)?.unsubscribe();
            child.selectOptions = [];
            this.reportForm.get(child.name).reset(child.displayType === 'none' ? child.defaultVal : '');
            if (child.displayType === 'select' && option && option.id !== undefined) {
              this.fetchSelectOptions(child, child.name, { [param.inputName]: option.id });
            }
          });
        }),
      );
    });
  }

  /**
   * Fetches Select Dropdown options for param type "Select".
   * @param {ReportParameter} param Parameter for which dropdown options are required.
   * @param {string} inputstring url substring for API call.
   */
  fetchSelectOptions(param: ReportParameter, inputstring: string, dependencies: Record<string, any> = {}) {
    this.optionRequests.get(param.name)?.unsubscribe();
    this.loadingParameters++;
    const request = this.reportsService
      .getSelectOptions(inputstring, dependencies)
      .pipe(
        timeout(15000),
        finalize(() => this.loadingParameters--),
      )
      .subscribe({
        next: (options: SelectOption[]) => {
          param.selectOptions = options;
          if (param.selectAll === 'Y' && !options.some((option) => String(option.id) === '-1')) {
            param.selectOptions.push({ id: '-1', name: 'All' });
          }
          const selection =
            param.selectOptions.find((option) => String(option.id) === String(param.defaultVal)) ||
            (param.selectAll === 'Y' ? param.selectOptions.find((option) => String(option.id) === '-1') : undefined) ||
            (param.selectOptions.length === 1 ? param.selectOptions[0] : undefined);
          if (selection) {
            this.reportForm.get(param.name).setValue(selection);
          }
        },
        error: () => {
          this.parameterError = `Unable to load ${param.label}. Open this report again to retry.`;
        },
      });
    this.optionRequests.set(param.name, request);
  }

  ngOnDestroy() {
    this.formSubscriptions.unsubscribe();
    this.optionRequests.forEach((request) => request.unsubscribe());
  }

  /**
   * Formats user response and readies it for utilization by run report function.
   * @param {any} response Object containing formcontrol values.
   */
  formatUserResponse(response: any) {
    const formattedResponse: any = {};
    let newKey: string;
    this.reportToBeExportedInRepository = false;
    for (const [key, value] of Object.entries(response)) {
      if (key === 'exportOutputToS3') {
        this.reportToBeExportedInRepository = value;
        continue;
      }

      const param: ReportParameter = this.paramData.find((_entry: any) => _entry.name === key);
      newKey = param.inputName;
      switch (param.displayType) {
        case 'text':
          formattedResponse[newKey] =
            this.isLoanAgeFilter(param) && (value === '' || value == null)
              ? param.variable === 'cycleX'
                ? 0
                : -1
              : value;
          break;
        case 'select':
          formattedResponse[newKey] = (value as { id: string | number }).id;
          break;
        case 'date':
          if (this.isTableReport()) {
            formattedResponse[newKey] = this.dateUtils.formatDate(value, Dates.DEFAULT_DATEFORMAT);
          } else {
            formattedResponse[newKey] = this.dateUtils.formatDate(value, this.settingsService.dateFormat);
          }
          this.reportUsesDates = true;
          break;
        case 'none':
          formattedResponse[newKey] = value;
          break;
      }
    }
    return formattedResponse;
  }

  /**
   * Core run report functionality.
   */
  run() {
    if (this.reportForm.invalid || this.loadingParameters || this.parameterError) {
      this.reportForm.markAllAsTouched();
      return;
    }
    this.isCollapsed = true;
    const userResponseValues = this.formatUserResponse(this.reportForm.value);
    let formData = {
      ...userResponseValues,
    };
    if (this.reportUsesDates) {
      let dateFormat = this.settingsService.dateFormat;
      if (this.isTableReport()) {
        dateFormat = Dates.DEFAULT_DATEFORMAT;
      }
      formData = {
        ...userResponseValues,
        locale: this.settingsService.language.code,
        dateFormat: dateFormat,
      };
    }
    if (this.reportToBeExportedInRepository) {
      formData['exportS3'] = true;
    }
    this.dataObject = {
      formData: formData,
      report: this.report,
      decimalChoice: this.decimalChoice.value,
    };
    switch (this.report.type) {
      case 'SMS':
      case 'Table':
      case 'Bancro':
        this.hideTable = false;
        break;
      case 'Chart':
        this.hideChart = false;
        break;
    }
  }
}

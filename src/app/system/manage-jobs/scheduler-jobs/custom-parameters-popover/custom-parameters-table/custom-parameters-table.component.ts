import { Component, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { JobIdAndParameterType, JobParameterType } from '../custom-parameters-popover.component';

@Component({
  selector: 'mifosx-custom-parameters-table',
  templateUrl: './custom-parameters-table.component.html',
  styleUrls: ['./custom-parameters-table.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CustomParametersTableComponent implements OnInit {
  @Input() displayName: string;
  @Input() jobId: string;
  @Input() jobParameters: JobParameterType[];
  @Input() disabled = false;
  updatedJobParameters: JobParameterType[] = [];
  ngOnInit() {
    this.updatedJobParameters = (this.jobParameters || []).map((parameter) => ({ ...parameter }));
    if (!this.updatedJobParameters.length) {
      this.addParameter();
    }
  }
  addParameter() {
    if (!this.disabled) {
      this.updatedJobParameters = [...this.updatedJobParameters, { parameterName: '', parameterValue: '' }];
    }
  }
  deleteParameter(index: number) {
    if (!this.disabled) {
      this.updatedJobParameters = this.updatedJobParameters.filter((row, current) => current !== index);
    }
  }
  get validationError(): string {
    const rows = this.updatedJobParameters.filter((row) => row.parameterName.trim() || row.parameterValue.trim());
    if (rows.some((row) => !row.parameterName.trim() || !row.parameterValue.trim())) {
      return 'Enter both a name and value for each parameter.';
    }
    const names = rows.map((row) => row.parameterName.trim());
    return new Set(names).size !== names.length ? 'Parameter names must be unique within this job.' : '';
  }
  getTableData(): JobIdAndParameterType {
    return {
      jobId: this.jobId,
      displayName: this.displayName,
      jobParameters: this.updatedJobParameters
        .filter((row) => row.parameterName.trim() || row.parameterValue.trim())
        .map((row) => ({ parameterName: row.parameterName.trim(), parameterValue: row.parameterValue })),
    };
  }
}

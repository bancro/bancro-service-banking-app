import { Component, ChangeDetectionStrategy } from '@angular/core';
import { EmployeeFormDirective } from '../employee-form.directive';
@Component({
  selector: 'mifosx-create-employee',
  templateUrl: '../employee-form.html',
  styleUrls: ['../_employee-form.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateEmployeeComponent extends EmployeeFormDirective {
  mode: 'create' | 'edit' | 'view' = 'create';
}

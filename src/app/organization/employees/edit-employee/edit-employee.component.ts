import { Component, ChangeDetectionStrategy } from '@angular/core';
import { EmployeeFormDirective } from '../employee-form.directive';
@Component({
  selector: 'mifosx-edit-employee',
  templateUrl: '../employee-form.html',
  styleUrls: ['../_employee-form.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditEmployeeComponent extends EmployeeFormDirective {
  mode: 'create' | 'edit' | 'view' = 'edit';
}

import { Component } from '@angular/core';
import { EmployeeFormDirective } from '../employee-form.directive';
@Component({
  selector: 'mifosx-edit-employee',
  templateUrl: '../employee-form.html',
  styleUrls: ['../_employee-form.scss'],
})
export class EditEmployeeComponent extends EmployeeFormDirective {
  mode: 'create' | 'edit' | 'view' = 'edit';
}

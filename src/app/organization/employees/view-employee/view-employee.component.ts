import { Component } from '@angular/core';
import { EmployeeFormDirective } from '../employee-form.directive';
@Component({
  selector: 'mifosx-view-employee',
  templateUrl: '../employee-form.html',
  styleUrls: ['../_employee-form.scss'],
})
export class ViewEmployeeComponent extends EmployeeFormDirective {
  mode: 'create' | 'edit' | 'view' = 'view';
}

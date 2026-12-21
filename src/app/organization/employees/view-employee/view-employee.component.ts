import { Component, ChangeDetectionStrategy } from '@angular/core';
import { EmployeeFormDirective } from '../employee-form.directive';
@Component({
  selector: 'mifosx-view-employee',
  templateUrl: '../employee-form.html',
  styleUrls: ['../_employee-form.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ViewEmployeeComponent extends EmployeeFormDirective {
  mode: 'create' | 'edit' | 'view' = 'view';
}

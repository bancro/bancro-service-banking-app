import { Component } from '@angular/core';
import { HolidayFormDirective } from '../holiday-form.directive';
@Component({
  selector: 'mifosx-edit-holiday',
  templateUrl: '../holiday-form.html',
  styleUrls: ['../_holiday-form.scss'],
})
export class EditHolidayComponent extends HolidayFormDirective {
  mode: 'create' | 'edit' | 'view' = 'edit';
}

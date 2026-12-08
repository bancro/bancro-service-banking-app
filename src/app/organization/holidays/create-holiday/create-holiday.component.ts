import { Component } from '@angular/core';
import { HolidayFormDirective } from '../holiday-form.directive';
@Component({
  selector: 'mifosx-create-holiday',
  templateUrl: '../holiday-form.html',
  styleUrls: ['../_holiday-form.scss'],
})
export class CreateHolidayComponent extends HolidayFormDirective {
  mode: 'create' | 'edit' | 'view' = 'create';
}

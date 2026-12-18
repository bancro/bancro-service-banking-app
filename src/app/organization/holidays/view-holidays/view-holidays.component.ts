import { Component } from '@angular/core';
import { HolidayFormDirective } from '../holiday-form.directive';
@Component({
  selector: 'mifosx-view-holidays',
  templateUrl: '../holiday-form.html',
  styleUrls: ['../_holiday-form.scss'],
})
export class ViewHolidaysComponent extends HolidayFormDirective {
  mode: 'create' | 'edit' | 'view' = 'view';
}

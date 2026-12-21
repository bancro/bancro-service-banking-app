import { Component, ChangeDetectionStrategy } from '@angular/core';
import { HolidayFormDirective } from '../holiday-form.directive';
@Component({
  selector: 'mifosx-edit-holiday',
  templateUrl: '../holiday-form.html',
  styleUrls: ['../_holiday-form.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditHolidayComponent extends HolidayFormDirective {
  mode: 'create' | 'edit' | 'view' = 'edit';
}

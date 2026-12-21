import { Component, ChangeDetectionStrategy } from '@angular/core';
import { OfficeFormDirective } from '../office-form.directive';
@Component({
  selector: 'mifosx-edit-office',
  templateUrl: '../office-form.html',
  styleUrls: ['../_office-form.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditOfficeComponent extends OfficeFormDirective {
  mode: 'create' | 'edit' | 'view' = 'edit';
}

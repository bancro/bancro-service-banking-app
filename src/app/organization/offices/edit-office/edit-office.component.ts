import { Component } from '@angular/core';
import { OfficeFormDirective } from '../office-form.directive';
@Component({ selector: 'mifosx-edit-office', templateUrl: '../office-form.html', styleUrls: ['../_office-form.scss'] })
export class EditOfficeComponent extends OfficeFormDirective {
  mode: 'create' | 'edit' | 'view' = 'edit';
}

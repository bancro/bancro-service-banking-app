import { Component } from '@angular/core';
import { OfficeFormDirective } from '../../office-form.directive';
@Component({
  selector: 'mifosx-general-tab',
  templateUrl: '../../office-form.html',
  styleUrls: ['../../_office-form.scss'],
})
export class GeneralTabComponent extends OfficeFormDirective {
  mode: 'create' | 'edit' | 'view' = 'view';
}

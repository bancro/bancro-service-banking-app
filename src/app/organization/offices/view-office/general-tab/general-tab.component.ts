import { Component, ChangeDetectionStrategy } from '@angular/core';
import { OfficeFormDirective } from '../../office-form.directive';
@Component({
  selector: 'mifosx-general-tab',
  templateUrl: '../../office-form.html',
  styleUrls: ['../../_office-form.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class GeneralTabComponent extends OfficeFormDirective {
  mode: 'create' | 'edit' | 'view' = 'view';
}

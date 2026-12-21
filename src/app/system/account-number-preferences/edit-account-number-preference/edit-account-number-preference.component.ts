import { Component, ChangeDetectionStrategy } from '@angular/core';
import { NumberPreferencesDirective } from '../number-preferences.directive';
@Component({
  selector: 'mifosx-edit-account-number-preference',
  templateUrl: '../number-preferences-workspace.html',
  styleUrls: ['./edit-account-number-preference.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditAccountNumberPreferenceComponent extends NumberPreferencesDirective {
  override mode: 'list' | 'create' | 'edit' | 'view' = 'edit';
}

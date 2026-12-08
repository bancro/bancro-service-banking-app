import { Component } from '@angular/core';
import { NumberPreferencesDirective } from '../number-preferences.directive';
@Component({
  selector: 'mifosx-edit-account-number-preference',
  templateUrl: '../number-preferences-workspace.html',
  styleUrls: ['./edit-account-number-preference.component.scss'],
})
export class EditAccountNumberPreferenceComponent extends NumberPreferencesDirective {
  override mode: 'list' | 'create' | 'edit' | 'view' = 'edit';
}

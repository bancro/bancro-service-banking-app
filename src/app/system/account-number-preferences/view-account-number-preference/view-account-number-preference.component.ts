import { Component } from '@angular/core';
import { NumberPreferencesDirective } from '../number-preferences.directive';
@Component({
  selector: 'mifosx-view-account-number-preference',
  templateUrl: '../number-preferences-workspace.html',
  styleUrls: ['./view-account-number-preference.component.scss'],
})
export class ViewAccountNumberPreferenceComponent extends NumberPreferencesDirective {
  override mode: 'list' | 'create' | 'edit' | 'view' = 'view';
}

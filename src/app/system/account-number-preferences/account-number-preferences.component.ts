import { Component } from '@angular/core';
import { NumberPreferencesDirective } from './number-preferences.directive';
@Component({
  selector: 'mifosx-account-number-preferences',
  templateUrl: './number-preferences-workspace.html',
  styleUrls: ['./account-number-preferences.component.scss'],
})
export class AccountNumberPreferencesComponent extends NumberPreferencesDirective {
  override mode: 'list' | 'create' | 'edit' | 'view' = 'list';
}

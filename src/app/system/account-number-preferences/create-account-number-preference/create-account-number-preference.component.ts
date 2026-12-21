import { Component, ChangeDetectionStrategy } from '@angular/core';
import { NumberPreferencesDirective } from '../number-preferences.directive';
@Component({
  selector: 'mifosx-create-account-number-preference',
  templateUrl: '../number-preferences-workspace.html',
  styleUrls: ['./create-account-number-preference.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateAccountNumberPreferenceComponent extends NumberPreferencesDirective {
  override mode: 'list' | 'create' | 'edit' | 'view' = 'create';
}

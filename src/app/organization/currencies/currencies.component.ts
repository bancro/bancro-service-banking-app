import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CurrencyWorkspaceDirective } from './currency-workspace.directive';
@Component({
  selector: 'mifosx-currencies',
  templateUrl: './currency-workspace.html',
  styleUrls: ['./_currency-workspace.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CurrenciesComponent extends CurrencyWorkspaceDirective {
  editing = false;
}

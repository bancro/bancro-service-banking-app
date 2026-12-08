import { Component } from '@angular/core';
import { CurrencyWorkspaceDirective } from '../currency-workspace.directive';
@Component({
  selector: 'mifosx-manage-currencies',
  templateUrl: '../currency-workspace.html',
  styleUrls: ['../_currency-workspace.scss'],
})
export class ManageCurrenciesComponent extends CurrencyWorkspaceDirective {
  editing = true;
}

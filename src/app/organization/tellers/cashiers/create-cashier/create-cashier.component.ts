import { Component } from '@angular/core';
import { CashierWorkspaceDirective } from '../cashier-workspace.directive';
@Component({
  selector: 'mifosx-create-cashier',
  templateUrl: '../cashier-workspace.html',
  styleUrls: ['../_cashier-workspace.scss'],
})
export class CreateCashierComponent extends CashierWorkspaceDirective {
  mode: 'directory' | 'create' | 'edit' | 'view' = 'create';
}

import { Component } from '@angular/core';
import { CashierWorkspaceDirective } from '../cashier-workspace.directive';
@Component({
  selector: 'mifosx-edit-cashier',
  templateUrl: '../cashier-workspace.html',
  styleUrls: ['../_cashier-workspace.scss'],
})
export class EditCashierComponent extends CashierWorkspaceDirective {
  mode: 'directory' | 'create' | 'edit' | 'view' = 'edit';
}

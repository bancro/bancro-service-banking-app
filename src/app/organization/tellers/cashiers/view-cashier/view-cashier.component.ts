import { Component } from '@angular/core';
import { CashierWorkspaceDirective } from '../cashier-workspace.directive';
@Component({
  selector: 'mifosx-view-cashier',
  templateUrl: '../cashier-workspace.html',
  styleUrls: ['../_cashier-workspace.scss'],
})
export class ViewCashierComponent extends CashierWorkspaceDirective {
  mode: 'directory' | 'create' | 'edit' | 'view' = 'view';
}

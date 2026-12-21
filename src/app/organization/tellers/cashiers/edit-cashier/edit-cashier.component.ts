import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CashierWorkspaceDirective } from '../cashier-workspace.directive';
@Component({
  selector: 'mifosx-edit-cashier',
  templateUrl: '../cashier-workspace.html',
  styleUrls: ['../_cashier-workspace.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditCashierComponent extends CashierWorkspaceDirective {
  mode: 'directory' | 'create' | 'edit' | 'view' = 'edit';
}

import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CashierWorkspaceDirective } from './cashier-workspace.directive';
@Component({
  selector: 'mifosx-cashiers',
  templateUrl: './cashier-workspace.html',
  styleUrls: ['./_cashier-workspace.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CashiersComponent extends CashierWorkspaceDirective {
  mode: 'directory' | 'create' | 'edit' | 'view' = 'directory';
}

import { Component } from '@angular/core';
import { DataTableWorkspaceDirective } from '../data-table-workspace.directive';
@Component({
  selector: 'mifosx-view-data-table',
  templateUrl: '../data-table-workspace.html',
  styleUrls: ['./view-data-table.component.scss'],
})
export class ViewDataTableComponent extends DataTableWorkspaceDirective {
  override mode: 'list' | 'create' | 'edit' | 'view' = 'view';
}

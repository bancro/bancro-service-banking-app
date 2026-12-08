import { Component } from '@angular/core';
import { DataTableWorkspaceDirective } from './data-table-workspace.directive';
@Component({
  selector: 'mifosx-manage-data-tables',
  templateUrl: './data-table-workspace.html',
  styleUrls: ['./manage-data-tables.component.scss'],
})
export class ManageDataTablesComponent extends DataTableWorkspaceDirective {
  override mode: 'list' | 'create' | 'edit' | 'view' = 'list';
}

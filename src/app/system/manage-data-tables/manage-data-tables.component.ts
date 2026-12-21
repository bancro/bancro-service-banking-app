import { Component, ChangeDetectionStrategy } from '@angular/core';
import { DataTableWorkspaceDirective } from './data-table-workspace.directive';
@Component({
  selector: 'mifosx-manage-data-tables',
  templateUrl: './data-table-workspace.html',
  styleUrls: ['./manage-data-tables.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ManageDataTablesComponent extends DataTableWorkspaceDirective {
  override mode: 'list' | 'create' | 'edit' | 'view' = 'list';
}

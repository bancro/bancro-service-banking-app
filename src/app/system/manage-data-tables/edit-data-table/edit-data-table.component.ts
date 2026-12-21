import { Component, ChangeDetectionStrategy } from '@angular/core';
import { DataTableWorkspaceDirective } from '../data-table-workspace.directive';
@Component({
  selector: 'mifosx-edit-data-table',
  templateUrl: '../data-table-workspace.html',
  styleUrls: ['./edit-data-table.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditDataTableComponent extends DataTableWorkspaceDirective {
  override mode: 'list' | 'create' | 'edit' | 'view' = 'edit';
}

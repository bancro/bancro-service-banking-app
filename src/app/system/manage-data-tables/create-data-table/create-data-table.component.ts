import { Component, ChangeDetectionStrategy } from '@angular/core';
import { DataTableWorkspaceDirective } from '../data-table-workspace.directive';
@Component({
  selector: 'mifosx-create-data-table',
  templateUrl: '../data-table-workspace.html',
  styleUrls: ['./create-data-table.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateDataTableComponent extends DataTableWorkspaceDirective {
  override mode: 'list' | 'create' | 'edit' | 'view' = 'create';
}

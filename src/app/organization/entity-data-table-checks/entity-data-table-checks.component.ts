import { Component } from '@angular/core';
import { EntityChecksWorkspaceDirective } from './entity-checks-workspace.directive';
@Component({
  selector: 'mifosx-entity-data-table-checks',
  templateUrl: './entity-checks-workspace.html',
  styleUrls: ['./_entity-checks-workspace.scss'],
})
export class EntityDataTableChecksComponent extends EntityChecksWorkspaceDirective {
  mode: 'list' | 'create' = 'list';
}

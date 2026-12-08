import { Component } from '@angular/core';
import { EntityChecksWorkspaceDirective } from '../entity-checks-workspace.directive';
@Component({
  selector: 'mifosx-create-enity-data-table-checks',
  templateUrl: '../entity-checks-workspace.html',
  styleUrls: ['../_entity-checks-workspace.scss'],
})
export class CreateEnityDataTableChecksComponent extends EntityChecksWorkspaceDirective {
  mode: 'list' | 'create' = 'create';
}

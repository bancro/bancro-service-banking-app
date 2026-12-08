import { Component } from '@angular/core';
import { RoleWorkspaceDirective } from '../role-workspace.directive';
@Component({
  selector: 'mifosx-view-role',
  templateUrl: '../role-workspace.html',
  styleUrls: ['./view-role.component.scss'],
})
export class ViewRoleComponent extends RoleWorkspaceDirective {
  override mode: 'list' | 'create' | 'edit' | 'view' = 'view';
}

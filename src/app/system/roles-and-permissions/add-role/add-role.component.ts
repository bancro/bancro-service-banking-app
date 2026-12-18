import { Component } from '@angular/core';
import { RoleWorkspaceDirective } from '../role-workspace.directive';
@Component({
  selector: 'mifosx-add-role',
  templateUrl: '../role-workspace.html',
  styleUrls: ['./add-role.component.scss'],
})
export class AddRoleComponent extends RoleWorkspaceDirective {
  override mode: 'list' | 'create' | 'edit' | 'view' = 'create';
}

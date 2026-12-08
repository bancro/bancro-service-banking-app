import { Component } from '@angular/core';
import { RoleWorkspaceDirective } from '../role-workspace.directive';
@Component({
  selector: 'mifosx-edit-role',
  templateUrl: '../role-workspace.html',
  styleUrls: ['./edit-role.component.scss'],
})
export class EditRoleComponent extends RoleWorkspaceDirective {
  override mode: 'list' | 'create' | 'edit' | 'view' = 'edit';
}

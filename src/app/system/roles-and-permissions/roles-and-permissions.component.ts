import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RoleWorkspaceDirective } from './role-workspace.directive';
@Component({
  selector: 'mifosx-roles-and-permissions',
  templateUrl: './role-workspace.html',
  styleUrls: ['./roles-and-permissions.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class RolesAndPermissionsComponent extends RoleWorkspaceDirective {
  override mode: 'list' | 'create' | 'edit' | 'view' = 'list';
}

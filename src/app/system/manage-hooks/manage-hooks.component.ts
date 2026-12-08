import { Component } from '@angular/core';
import { HooksWorkspaceDirective } from './hooks-workspace.directive';
@Component({
  selector: 'mifosx-manage-hooks',
  templateUrl: './hooks-workspace.html',
  styleUrls: ['./manage-hooks.component.scss'],
})
export class ManageHooksComponent extends HooksWorkspaceDirective {
  override mode: 'list' = 'list';
}

import { Component } from '@angular/core';
import { HooksWorkspaceDirective } from '../hooks-workspace.directive';
@Component({
  selector: 'mifosx-create-hook',
  templateUrl: '../hooks-workspace.html',
  styleUrls: ['./create-hook.component.scss'],
})
export class CreateHookComponent extends HooksWorkspaceDirective {
  override mode: 'create' = 'create';
}

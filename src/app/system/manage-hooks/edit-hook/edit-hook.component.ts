import { Component, ChangeDetectionStrategy } from '@angular/core';
import { HooksWorkspaceDirective } from '../hooks-workspace.directive';
@Component({
  selector: 'mifosx-edit-hook',
  templateUrl: '../hooks-workspace.html',
  styleUrls: ['./edit-hook.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditHookComponent extends HooksWorkspaceDirective {
  override mode: 'edit' = 'edit';
}

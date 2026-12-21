import { Component, ChangeDetectionStrategy } from '@angular/core';
import { HooksWorkspaceDirective } from './hooks-workspace.directive';
@Component({
  selector: 'mifosx-manage-hooks',
  templateUrl: './hooks-workspace.html',
  styleUrls: ['./manage-hooks.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ManageHooksComponent extends HooksWorkspaceDirective {
  override mode: 'list' = 'list';
}

import { Component, ChangeDetectionStrategy } from '@angular/core';
import { HooksWorkspaceDirective } from '../hooks-workspace.directive';
@Component({
  selector: 'mifosx-view-hook',
  templateUrl: '../hooks-workspace.html',
  styleUrls: ['./view-hook.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ViewHookComponent extends HooksWorkspaceDirective {
  override mode: 'view' = 'view';
}

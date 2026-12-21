import { Component, ChangeDetectionStrategy } from '@angular/core';
import { AdhocWorkspaceDirective } from '../adhoc-workspace.directive';
@Component({
  selector: 'mifosx-edit-adhoc-query',
  templateUrl: '../adhoc-workspace.html',
  styleUrls: ['../_adhoc-workspace.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditAdhocQueryComponent extends AdhocWorkspaceDirective {
  mode = 'edit';
}

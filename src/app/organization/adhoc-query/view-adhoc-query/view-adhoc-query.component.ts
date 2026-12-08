import { Component } from '@angular/core';
import { AdhocWorkspaceDirective } from '../adhoc-workspace.directive';
@Component({
  selector: 'mifosx-view-adhoc-query',
  templateUrl: '../adhoc-workspace.html',
  styleUrls: ['../_adhoc-workspace.scss'],
})
export class ViewAdhocQueryComponent extends AdhocWorkspaceDirective {
  mode = 'view';
}

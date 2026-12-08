import { Component } from '@angular/core';
import { AdhocWorkspaceDirective } from './adhoc-workspace.directive';
@Component({
  selector: 'mifosx-adhoc-query',
  templateUrl: './adhoc-workspace.html',
  styleUrls: ['./_adhoc-workspace.scss'],
})
export class AdhocQueryComponent extends AdhocWorkspaceDirective {
  mode = 'list';
}

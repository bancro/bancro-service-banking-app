import { Component } from '@angular/core';
import { CriteriaWorkspaceDirective } from './criteria-workspace.directive';
@Component({
  selector: 'mifosx-loan-provisioning-criteria',
  templateUrl: './criteria-workspace.html',
  styleUrls: ['./_criteria-workspace.scss'],
})
export class LoanProvisioningCriteriaComponent extends CriteriaWorkspaceDirective {
  mode: 'list' | 'create' | 'edit' | 'view' = 'list';
}

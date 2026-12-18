import { Component } from '@angular/core';
import { CriteriaWorkspaceDirective } from '../criteria-workspace.directive';
@Component({
  selector: 'mifosx-create-loan-provisioning-criteria',
  templateUrl: '../criteria-workspace.html',
  styleUrls: ['../_criteria-workspace.scss'],
})
export class CreateLoanProvisioningCriteriaComponent extends CriteriaWorkspaceDirective {
  mode: 'list' | 'create' | 'edit' | 'view' = 'create';
}

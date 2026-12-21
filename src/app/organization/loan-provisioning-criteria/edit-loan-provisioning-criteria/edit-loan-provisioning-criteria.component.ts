import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CriteriaWorkspaceDirective } from '../criteria-workspace.directive';
@Component({
  selector: 'mifosx-edit-loan-provisioning-criteria',
  templateUrl: '../criteria-workspace.html',
  styleUrls: ['../_criteria-workspace.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditLoanProvisioningCriteriaComponent extends CriteriaWorkspaceDirective {
  mode: 'list' | 'create' | 'edit' | 'view' = 'edit';
}

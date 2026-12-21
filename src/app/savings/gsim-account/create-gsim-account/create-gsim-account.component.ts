import { ChangeDetectorRef, inject, ChangeDetectionStrategy } from '@angular/core';
import { MatStepper } from '@angular/material/stepper';
import { MatTableDataSource } from '@angular/material/table';
import { GroupsService } from 'app/groups/groups.service';
import { ApplicationDraftsComponent } from 'app/shared/application-drafts/application-drafts.component';
import { ApplicationDraftScope } from 'app/shared/application-drafts/application-drafts.service';
import {
  firstDraftValue,
  requireCurrentProduct,
  restoreApplicationForm,
  DraftRestoreError,
} from 'app/shared/application-drafts/application-draft-forms';
import { formErrorMessage } from 'app/core/http/request-error-message';
/** Angular Imports */
import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

/** Custom Components */
import { SavingsAccountDetailsStepComponent } from '../../savings-account-stepper/savings-account-details-step/savings-account-details-step.component';
import { SavingsAccountTermsStepComponent } from '../../savings-account-stepper/savings-account-terms-step/savings-account-terms-step.component';
import { SavingsAccountChargesStepComponent } from '../../savings-account-stepper/savings-account-charges-step/savings-account-charges-step.component';

/** Custom Services */
import { SavingsService } from '../../savings.service';
import { SettingsService } from 'app/settings/settings.service';
import { Dates } from 'app/core/utils/dates';

/**
 * Create GSIM Account Component
 */
@Component({
  selector: 'mifosx-create-gsim-account',
  templateUrl: './create-gsim-account.component.html',
  styleUrls: ['./create-gsim-account.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateGsimAccountComponent implements OnInit {
  @ViewChild(ApplicationDraftsComponent) draftPanel: ApplicationDraftsComponent;
  @ViewChild(MatStepper) draftStepper: MatStepper;
  private readonly groupsService = inject(GroupsService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  submitting = false;
  submitted = false;
  submitError = '';

  /** Savings Account Template */
  savingsAccountTemplate: any;
  /** Savings Account Product Template */
  savingsAccountProductTemplate: any;
  /** Table Data Source */
  dataSource: any;
  /** Selected Members */
  selectedMembers: any;

  /** Savings Account Details Step */
  @ViewChild(SavingsAccountDetailsStepComponent, { static: true })
  savingsAccountDetailsStep: SavingsAccountDetailsStepComponent;
  /** Savings Account Terms Step */
  @ViewChild(SavingsAccountTermsStepComponent, { static: true })
  savingsAccountTermsStep: SavingsAccountTermsStepComponent;
  /** Savings Account Charges Step */
  @ViewChild(SavingsAccountChargesStepComponent, { static: true })
  savingsAccountChargesStep: SavingsAccountChargesStepComponent;
  captureDraft = (): { step: number; state: any } => ({
    step: this.draftStepper.selectedIndex,
    state: {
      details: this.savingsAccountDetailsForm.getRawValue(),
      terms: this.savingsAccountTermsForm.getRawValue(),
      charges: this.savingsAccountChargesStep.chargesDataSource,
      collateral: [],
      disbursements: [],
      datatables: {
        members: (this.activeClientMembers || []).map((m: any) => ({
          id: m.id,
          selected: !!m.selected,
          principal: m.principal ?? null,
          loanPurposeId: m.loanPurposeId ?? null,
        })),
      },
    },
  })
  restoreDraft = async (saved: any) => {
    const state = saved.state;
    const group: any = await firstDraftValue(this.groupsService.getGroupData(String(this.draftScope.entityId)));
    const members = (group.activeClientMembers || []).map((m: any) => ({ ...m }));
    const selected = state.datatables.members || [];
    if (selected.some((m: any) => m.selected && !members.some((current: any) => current.id === m.id))) {
      throw new DraftRestoreError('Group members: a saved member is no longer active in this group.');
    }
    requireCurrentProduct(this.savingsAccountTemplate.productOptions, state.details.productId);
    const product: any = state.details.productId
      ? await firstDraftValue(
          this.savingsService.getSavingsAccountTemplate(
            String(this.draftScope.entityId),
            state.details.productId,
            true,
          ),
        )
      : null;
    members.forEach((member: any) => {
      const savedMember = selected.find((m: any) => m.id === member.id);
      if (savedMember) {
        Object.assign(member, savedMember);
      }
    });
    this.dataSource = members;
    this.savingsAccountProductTemplate = product;
    this.savingsAccountDetailsStep.fieldOfficerData = product?.fieldOfficerOptions || [];
    this.savingsAccountDetailsStep.savingsProductSelected = !!product;
    this.changeDetector.detectChanges();
    restoreApplicationForm(this.savingsAccountDetailsForm, state.details, true);
    restoreApplicationForm(this.savingsAccountTermsForm, state.terms);
    this.savingsAccountChargesStep.chargesDataSource = state.charges;
    this.savingsAccountChargesStep.activeClientMembers = members;
    this.savingsAccountChargesStep.dataSource = new MatTableDataSource(members);
    this.savingsAccountChargesStep.toggleSelect();
    this.changeDetector.detectChanges();
    this.draftStepper.selectedIndex = Math.min(saved.step, this.draftStepper.steps.length - 1);
  }
  get draftScope(): ApplicationDraftScope {
    return { workflow: 'gsim', context: 'group', entityId: Number(this.savingsAccountTemplate.groupId) };
  }

  /**
   * Fetches savings account template from `resolve`
   * @param {ActivatedRoute} route Activated Route
   * @param {Router} router Router
   * @param {Dates} dateUtils Date Utils
   * @param {SavingsService} savingsService Savings Service
   * @param {SettingsService} settingsService Settings Service
   */
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private dateUtils: Dates,
    private savingsService: SavingsService,
    private settingsService: SettingsService,
  ) {
    this.route.data.subscribe((data: { savingsAccountTemplate: any; groupsData: any }) => {
      this.savingsAccountTemplate = data.savingsAccountTemplate;
      this.dataSource = data.groupsData.activeClientMembers;
    });
  }

  /**
   * Retrieves savings account details form.
   */
  get savingsAccountDetailsForm() {
    return this.savingsAccountDetailsStep.savingsAccountDetailsForm;
  }

  /**
   * Retrieves savings account terms form.
   */
  get savingsAccountTermsForm() {
    return this.savingsAccountTermsStep.savingsAccountTermsForm;
  }

  /**
   * Retrieves savings account terms form.
   */
  get activeClientMembers() {
    return this.dataSource;
  }

  /**
   * Checks validity of overall savings account form.
   */
  get savingsAccountFormValid() {
    return this.savingsAccountDetailsForm.valid && this.savingsAccountTermsForm.valid;
  }

  /**
   * Retrieves savings account object.
   */
  get savingsAccount() {
    this.selectedMembers = this.savingsAccountChargesStep.selectedClientMembers;
    return {
      ...this.savingsAccountDetailsStep.savingsAccountDetails,
      ...this.savingsAccountTermsStep.savingsAccountTerms,
      ...this.savingsAccountChargesStep.savingsAccountCharges,
    };
  }

  ngOnInit(): void {}

  /**
   * Sets savings account product template.
   * @param {any} $event API response
   */
  setTemplate($event: any) {
    this.savingsAccountProductTemplate = $event;
  }

  /** Set Body for each client selected */
  setData(client: any): any {
    const locale = this.settingsService.language.code;
    const dateFormat = this.settingsService.dateFormat;
    const monthDayFormat = 'dd MMMM';
    const data = {
      ...this.savingsAccount,
      charges: this.savingsAccount.charges.map((charge: any) => ({
        chargeId: charge.id,
        amount: charge.amount,
      })),
      clientId: client.id,
      isGSIM: true,

      submittedOnDate: this.dateUtils.formatDate(this.savingsAccount.submittedOnDate, dateFormat),
      dateFormat,
      monthDayFormat,
      locale,
    };
    data.groupId = this.savingsAccountTemplate.groupId;

    return data;
  }

  /** Request Body Data */
  buildRequestData(): any[] {
    const requestData = [];
    // Core stores this correlation key in DECIMAL(10), not a timestamp or UUID.
    const applicationId = crypto.getRandomValues(new Uint32Array(1))[0] + 1;
    const memberSelected = this.savingsAccountChargesStep.selectedClientMembers.selectedMembers;
    for (let index = 0; index < memberSelected.length; index++) {
      requestData.push({
        ...this.setData(memberSelected[index]),
        applicationId,
        lastApplication: index === memberSelected.length - 1,
        ...(index === 0 ? { isParentAccount: true } : {}),
      });
    }
    return requestData;
  }

  /**
   * Creates a new GSIM account.
   */
  async submit() {
    if (this.submitting || this.submitted || this.draftPanel?.busy || this.draftPanel?.candidate) {
      return;
    }
    const members = this.savingsAccountChargesStep.selectedClientMembers.selectedMembers;
    if (!this.savingsAccountFormValid || !members.length) {
      this.submitError = 'Group application: complete required fields and select active members.';
      return;
    }
    this.submitting = true;
    this.submitError = '';
    try {
      const current: any = await firstDraftValue(this.groupsService.getGroupData(String(this.draftScope.entityId)));
      if (members.some((m: any) => !(current.activeClientMembers || []).some((c: any) => c.id === m.id))) {
        throw new DraftRestoreError('Group members: refresh the group because a selected member is no longer active.');
      }
      const data = this.buildRequestData();
      const response: any = await firstDraftValue(this.savingsService.createGsimAcccount({ clientArray: data }));

      this.submitted = true;
      const navigate = () => {
        this.router.navigate(['/groups', this.draftScope.entityId]);
      };
      if (this.draftPanel) {
        await this.draftPanel.finishSubmission(navigate);
      } else {
        navigate();
      }
    } catch (error) {
      this.submitError =
        error instanceof DraftRestoreError
          ? error.message
          : formErrorMessage(error, 'Group application / Submit') + ' Your entries and draft are kept.';
    } finally {
      this.submitting = false;
    }
  }
}

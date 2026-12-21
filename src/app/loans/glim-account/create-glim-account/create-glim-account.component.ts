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
import { Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { Dates } from 'app/core/utils/dates';
import { LoansService } from 'app/loans/loans.service';
import { SettingsService } from 'app/settings/settings.service';
import { GlimChargesStepComponent } from './glim-account-stepper/glim-charges-step/glim-charges-step.component';
import { GlimDetailsStepComponent } from './glim-account-stepper/glim-details-step/glim-details-step.component';
import { GlimTermsStepComponent } from './glim-account-stepper/glim-terms-step/glim-terms-step.component';

@Component({
  selector: 'mifosx-create-glim-account',
  templateUrl: './create-glim-account.component.html',
  styleUrls: ['./create-glim-account.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateGlimAccountComponent implements OnInit {
  @ViewChild(ApplicationDraftsComponent) draftPanel: ApplicationDraftsComponent;
  @ViewChild(MatStepper) draftStepper: MatStepper;
  private readonly groupsService = inject(GroupsService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  submitting = false;
  submitted = false;
  submitError = '';

  /** Imports all the step component */
  @ViewChild(GlimDetailsStepComponent, { static: true }) loansAccountDetailsStep: GlimDetailsStepComponent;
  @ViewChild(GlimTermsStepComponent, { static: true }) loansAccountTermsStep: GlimTermsStepComponent;
  @ViewChild(GlimChargesStepComponent, { static: true }) loansAccountChargesStep: GlimChargesStepComponent;

  /** Loans Account Template */
  loansAccountTemplate: any;
  /** Loans Account Product Template */
  loansAccountProductTemplate: any;
  /** Collateral Options */
  collateralOptions: any;
  /** Multi Disburse Loan */
  multiDisburseLoan: any;
  /** Principal Amount */
  principal: any;

  accountLinkingOptions: any;

  totalLoan: any;

  /** Table Data Source */
  dataSource: any;
  /** Selected Members */
  selectedMembers: any;
  /** Selected Members */
  activeClientMembers: any;
  gsimData: any;
  captureDraft = (): { step: number; state: any } => ({
    step: this.draftStepper.selectedIndex,
    state: {
      details: this.loansAccountDetailsForm.getRawValue(),
      terms: this.loansAccountTermsForm.getRawValue(),
      charges: this.loansAccountChargesStep.chargesDataSource,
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
    requireCurrentProduct(this.loansAccountTemplate.productOptions, state.details.productId);
    const product: any = state.details.productId
      ? await firstDraftValue(
          this.loansService.getLoansAccountTemplateResource(
            String(this.draftScope.entityId),
            true,
            state.details.productId,
          ),
        )
      : null;
    members.forEach((member: any) => {
      const savedMember = selected.find((m: any) => m.id === member.id);
      if (savedMember) {
        Object.assign(member, savedMember);
      }
    });
    this.activeClientMembers = members;
    this.loansAccountProductTemplate = product;
    this.loansAccountDetailsStep.loanOfficerOptions = product?.loanOfficerOptions || [];
    this.loansAccountDetailsStep.fundOptions = product?.fundOptions || [];
    this.loansAccountDetailsStep.accountLinkingOptions = product?.accountLinkingOptions || [];
    this.changeDetector.detectChanges();
    restoreApplicationForm(this.loansAccountDetailsForm, state.details, true);
    restoreApplicationForm(this.loansAccountTermsForm, state.terms);
    this.loansAccountChargesStep.chargesDataSource = state.charges;
    this.loansAccountChargesStep.activeClientMembers = members;
    this.loansAccountChargesStep.dataSource = new MatTableDataSource(members);
    this.loansAccountChargesStep.toggleSelect();
    this.changeDetector.detectChanges();
    this.draftStepper.selectedIndex = Math.min(saved.step, this.draftStepper.steps.length - 1);
  }
  get draftScope(): ApplicationDraftScope {
    return { workflow: 'glim', context: 'group', entityId: Number(this.loansAccountTemplate.group.id) };
  }
  /**
   * Sets loans account details form.
   * @param {FormBuilder} formBuilder Form Builder.
   * @param {LoansService} loansService Loans Service.
   * @param {SettingsService} settingsService SettingsService
   */
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private loansService: LoansService,
    private settingsService: SettingsService,
    public dialog: MatDialog,
    private dateUtils: Dates,
  ) {
    this.route.data.subscribe((data: { loansAccountTemplate: any; gsimData: any; groupsData: any }) => {
      this.loansAccountTemplate = data.loansAccountTemplate;
      this.activeClientMembers = data.groupsData.activeClientMembers;
      this.gsimData = data.gsimData;
    });
  }

  /** Get Loans Account Details Form Data */
  get loansAccountDetailsForm() {
    return this.loansAccountDetailsStep.loansAccountDetailsForm;
  }

  /** Get Loans Account Terms Form Data */
  get loansAccountTermsForm() {
    return this.loansAccountTermsStep.loansAccountTermsForm;
  }

  /** Checks wheter all the forms in different steps are valid or not */
  get loansAccountFormValid() {
    return this.loansAccountDetailsForm.valid && this.loansAccountTermsForm.valid;
  }

  /** Gets principal Amount */
  get loanPrincipal() {
    return this.loansAccountTermsStep.loansAccountTermsForm.value.principal;
  }

  /** Retrieves Data of all forms except Currency to submit the data */
  get loansAccount() {
    this.selectedMembers = this.loansAccountChargesStep.selectedClientMembers;
    return {
      ...this.loansAccountDetailsStep.loansAccountDetails,
      ...this.loansAccountTermsStep.loansAccountTerms,
      ...this.loansAccountChargesStep.loansAccountCharges,
    };
  }

  ngOnInit(): void {}

  /**
   * Sets loans account product template and collateral template
   * @param {any} $event API response
   */
  setTemplate($event: any) {
    this.loansAccountProductTemplate = $event;
  }

  setData(client: any): any {
    const locale = this.settingsService.language.code;
    const dateFormat = this.settingsService.dateFormat;
    // const monthDayFormat = 'dd MMMM';
    const data = {
      ...this.loansAccount,
      charges: this.loansAccount.charges.map((charge: any) => ({
        chargeId: charge.id,
        amount: charge.amount,
      })),
      clientId: client.id,
      totalLoan: this.totalLoan,
      loanType: 'glim',
      amortizationType: 1,

      principal: Number(client.principal),
      ...(client.loanPurposeId != null ? { loanPurposeId: client.loanPurposeId } : {}),
      syncDisbursementWithMeeting: false,
      expectedDisbursementDate: this.dateUtils.formatDate(this.loansAccount.expectedDisbursementDate, dateFormat),
      submittedOnDate: this.dateUtils.formatDate(this.loansAccount.submittedOnDate, dateFormat),
      dateFormat,
      // monthDayFormat,
      locale,
    };
    data.groupId = this.loansAccountTemplate.group.id;
    for (const field of ['repaymentsStartingFromDate', 'interestChargedFromDate']) {
      if (data[field]) {
        data[field] = this.dateUtils.formatDate(data[field], dateFormat);
      } else {
        delete data[field];
      }
    }

    return data;
  }

  /** Request Body Data */
  buildRequestData(): any[] {
    const requestData = [];
    // Core stores this correlation key in DECIMAL(10), not a timestamp or UUID.
    const applicationId = crypto.getRandomValues(new Uint32Array(1))[0] + 1;
    const memberSelected = this.loansAccountChargesStep.selectedClientMembers.selectedMembers;
    this.totalLoanAmount();
    for (let index = 0; index < memberSelected.length; index++) {
      requestData.push({
        requestId: index.toString(),
        method: 'POST',
        relativeUrl: 'loans',
        body: JSON.stringify({
          ...this.setData(memberSelected[index]),
          applicationId,
          lastApplication: index === memberSelected.length - 1,
          ...(index === 0 ? { isParentAccount: true } : {}),
        }),
      });
    }
    return requestData;
  }

  totalLoanAmount(): any {
    let total = 0;
    const memberSelected = this.loansAccountChargesStep.selectedClientMembers.selectedMembers;
    for (let index = 0; index < memberSelected.length; index++) {
      total += Number(memberSelected[index].principal);
    }
    this.totalLoan = total;
  }

  /**
   * Creates a new GSIM account.
   */
  async submit() {
    if (this.submitting || this.submitted || this.draftPanel?.busy || this.draftPanel?.candidate) {
      return;
    }
    const members = this.loansAccountChargesStep.selectedClientMembers.selectedMembers;
    if (
      !this.loansAccountFormValid ||
      !members.length ||
      members.some((m: any) => !Number.isFinite(Number(m.principal)) || Number(m.principal) <= 0)
    ) {
      this.submitError =
        'Group application: complete required fields and select active members with a positive principal each.';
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
      const response: any = await firstDraftValue(this.loansService.createGlimAccount(data));
      if (
        !Array.isArray(response) ||
        response.length !== data.length ||
        response.some((r: any) => !Number.isInteger(r.statusCode) || r.statusCode < 200 || r.statusCode >= 300)
      ) {
        throw new DraftRestoreError(
          'Group loan submission was rejected. Review member details and the accounting setup; your draft is kept.',
        );
      }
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

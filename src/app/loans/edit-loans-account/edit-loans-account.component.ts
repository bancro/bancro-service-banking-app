import { ApplicationDraftsComponent } from 'app/shared/application-drafts/application-drafts.component';
import { finalize } from 'rxjs/operators';
import { MatStepper } from '@angular/material/stepper';
import { ApplicationDraftScope } from 'app/shared/application-drafts/application-drafts.service';
import {
  DraftRestoreError,
  firstDraftValue,
  requireCurrentProduct,
  restoreApplicationForm,
} from 'app/shared/application-drafts/application-draft-forms';
import { ClientsService } from 'app/clients/clients.service';
import { ChangeDetectorRef, Component, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LoansService } from '../loans.service';
import { LoansAccountDetailsStepComponent } from '../loans-account-stepper/loans-account-details-step/loans-account-details-step.component';
import { LoansAccountTermsStepComponent } from '../loans-account-stepper/loans-account-terms-step/loans-account-terms-step.component';
import { LoansAccountChargesStepComponent } from '../loans-account-stepper/loans-account-charges-step/loans-account-charges-step.component';

/** Custom Services */
import { SettingsService } from 'app/settings/settings.service';
import { Dates } from 'app/core/utils/dates';

/**
 * Edit Loans
 */
@Component({
  selector: 'mifosx-edit-loans-account',
  templateUrl: './edit-loans-account.component.html',
  styleUrls: ['./edit-loans-account.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditLoansAccountComponent implements OnInit {
  @ViewChild(ApplicationDraftsComponent) draftPanel: ApplicationDraftsComponent;
  @ViewChild('loansAccountStepper') draftStepper: MatStepper;
  isSubmitting = false;
  isSubmitted = false;

  @ViewChild(LoansAccountDetailsStepComponent, { static: true })
  loansAccountDetailsStep: LoansAccountDetailsStepComponent;
  @ViewChild(LoansAccountTermsStepComponent, { static: true }) loansAccountTermsStep: LoansAccountTermsStepComponent;
  @ViewChild(LoansAccountChargesStepComponent, { static: true })
  loansAccountChargesStep: LoansAccountChargesStepComponent;

  loansAccountAndTemplate: any;
  /** Loans Account Product Template */
  loansAccountProductTemplate: any;
  /** Collateral Options */
  collateralOptions: any;
  /** Loan Id */
  loanId: any;
  /** Currency Code */
  currencyCode: string;
  captureDraft = (): { step: number; state: any } => ({
    step: this.draftStepper.selectedIndex,
    state: {
      details: this.loansAccountDetailsForm.getRawValue(),
      terms: this.loansAccountTermsForm.getRawValue(),
      charges: this.loansAccountChargesStep.chargesDataSource,
      collateral: this.loansAccountTermsStep.collateralDataSource,
      disbursements: this.loansAccountTermsStep.disbursementDataSource,
      datatables: {},
    },
  })
  restoreDraft = async (saved: any) => {
    const fresh = await firstDraftValue(this.loansService.getLoansAccountAndTemplateResource(this.loanId));
    if (Number(fresh.status?.id) !== 100) {
      throw new DraftRestoreError('Loan: this application is no longer pending. Refresh before editing.');
    }
    const state = saved.state;
    requireCurrentProduct(fresh.productOptions, state.details.productId);
    const product = await firstDraftValue(
      this.loansService.getLoansAccountTemplateResource(
        fresh.clientId || fresh.group?.id || fresh.groupId,
        !fresh.clientId,
        state.details.productId,
      ),
    );
    const collateral: any = fresh.clientId
      ? await firstDraftValue(this.clientService.getCollateralTemplate(fresh.clientId))
      : [];
    if (
      state.collateral.some(
        (item: any) => !collateral.some((option: any) => option.collateralId === item.type?.collateralId),
      )
    ) {
      throw new DraftRestoreError(
        'Collateral: a saved item is no longer available. Review the customer collateral before resuming.',
      );
    }
    const linkedId = state.details.linkAccountId;
    if (linkedId && !product.accountLinkingOptions?.some((account: any) => Number(account.id) === Number(linkedId))) {
      throw new DraftRestoreError('Linked savings account: the saved account is no longer eligible.');
    }
    this.loansAccountAndTemplate = fresh;
    this.loansAccountDetailsForm.reset({}, { emitEvent: false });
    this.loansAccountTermsForm.reset({}, { emitEvent: false });
    this.loansAccountProductTemplate = product;
    this.currencyCode = product.currency?.code;
    this.collateralOptions = collateral;
    const details = this.loansAccountDetailsStep;
    details.loanOfficerOptions = product.loanOfficerOptions || [];
    details.loanPurposeOptions = product.loanPurposeOptions || [];
    details.fundOptions = product.fundOptions || [];
    details.accountLinkingOptions = product.accountLinkingOptions || [];
    details.loanProductSelected = true;
    this.changeDetector.detectChanges();
    restoreApplicationForm(this.loansAccountDetailsForm, state.details, true);
    restoreApplicationForm(this.loansAccountTermsForm, state.terms);
    this.loansAccountChargesStep.chargesDataSource = state.charges;
    this.loansAccountChargesStep.pristine = false;
    const terms = this.loansAccountTermsStep;
    terms.collateralDataSource = state.collateral.map((item: any) => ({
      ...item,
      type: collateral.find((option: any) => option.collateralId === item.type.collateralId),
    }));
    terms.totalCollateralValue = terms.collateralDataSource.reduce(
      (sum: number, item: any) => sum + (item.type.pctToBase * item.type.basePrice * item.value) / 100,
      0,
    );
    terms.disbursementDataSource = state.disbursements;
    terms.totalMultiDisbursed = state.disbursements.reduce((sum: number, item: any) => sum + Number(item.principal), 0);
    terms.isMultiDisbursedCompleted =
      terms.totalMultiDisbursed === Number(this.loansAccountTermsForm.get('principalAmount').value);
    terms.pristine = false;
    this.changeDetector.detectChanges();
    this.draftStepper.selectedIndex = Math.min(saved.step, this.draftStepper.steps.length - 1);
  }
  get draftScope(): ApplicationDraftScope {
    return { workflow: 'loan', context: 'account', entityId: Number(this.loanId) };
  }

  /**
   * Sets loans account edit form.
   * @param {route} ActivatedRoute Activated Route.
   * @param {router} Router Router.
   * @param {Dates} dateUtils Date Utils
   * @param {loansService} LoansService Loans Service
   * @param {SettingsService} settingsService Settings Service
   */
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private dateUtils: Dates,
    private loansService: LoansService,
    private settingsService: SettingsService,
    private clientService: ClientsService,
    private changeDetector: ChangeDetectorRef,
  ) {
    this.route.data.subscribe((data: { loansAccountAndTemplate: any }) => {
      this.loansAccountAndTemplate = data.loansAccountAndTemplate;
    });
    this.loanId = this.route.snapshot.params['loanId'];
  }

  /** Get Loans Account Details Form Data */
  get loansAccountDetailsForm() {
    return this.loansAccountDetailsStep.loansAccountDetailsForm;
  }

  /** Get Loans Account Terms Form Data */
  get loansAccountTermsForm() {
    return this.loansAccountTermsStep.loansAccountTermsForm;
  }

  /** Checks wheter all the forms in different steps are valid and not pristine */
  get loansAccountFormValidAndNotPristine() {
    return (
      this.loansAccountDetailsForm.valid &&
      this.loansAccountTermsForm.valid &&
      (!this.loansAccountDetailsForm.pristine ||
        !this.loansAccountTermsForm.pristine ||
        !this.loansAccountTermsStep.pristine ||
        !this.loansAccountChargesStep.pristine)
    );
  }

  /** Retrieves Data of all forms except Currency to submit the data */
  get loansAccount() {
    return {
      ...this.loansAccountDetailsStep.loansAccountDetails,
      ...this.loansAccountTermsStep.loansAccountTerms,
      ...this.loansAccountChargesStep.loansAccountCharges,
      ...this.loansAccountTermsStep.loanCollateral,
      ...this.loansAccountTermsStep.disbursementData,
    };
  }

  ngOnInit() {}

  /**
   * Sets loans account product template and collateral template
   * @param {any} $event API response
   */
  setTemplate($event: any) {
    this.loansAccountProductTemplate = $event;
    this.currencyCode = this.loansAccountProductTemplate.currency.code;
    if (this.loansAccountProductTemplate.loanProductId) {
      this.loansService
        .getLoansCollateralTemplateResource(this.loansAccountProductTemplate.loanProductId)
        .subscribe((response: any) => {
          this.collateralOptions = response.loanCollateralOptions;
        });
    }
  }

  /**
   * Submits Data to create loan account
   */
  submit() {
    if (
      this.isSubmitting ||
      this.isSubmitted ||
      this.draftPanel?.busy ||
      this.draftPanel?.candidate ||
      !this.loansAccountFormValidAndNotPristine
    ) {
      return;
    }
    const locale = this.settingsService.language.code;
    const dateFormat = this.settingsService.dateFormat;
    const loanType = 'individual';
    const loansAccountData = {
      ...this.loansAccount,
      clientId: this.loansAccountAndTemplate.clientId,
      charges: this.loansAccount.charges.map((charge: any) => ({
        chargeId: charge.id,
        amount: charge.amount,
        dueDate: charge.dueDate && this.dateUtils.formatDate(charge.dueDate, dateFormat),
      })),
      collateral: this.loansAccount.collateral.map((collateralEle: any) => ({
        type: collateralEle.type,
        value: collateralEle.value,
        description: collateralEle.description,
      })),
      disbursementData: this.loansAccount.disbursementData.map((item: any) => ({
        expectedDisbursementDate: this.dateUtils.formatDate(item.expectedDisbursementDate, dateFormat),
        principal: item.principal,
      })),
      interestChargedFromDate: this.dateUtils.formatDate(this.loansAccount.interestChargedFromDate, dateFormat),
      repaymentsStartingFromDate: this.dateUtils.formatDate(this.loansAccount.repaymentsStartingFromDate, dateFormat),
      submittedOnDate: this.dateUtils.formatDate(this.loansAccount.submittedOnDate, dateFormat),
      expectedDisbursementDate: this.dateUtils.formatDate(this.loansAccount.expectedDisbursementDate, dateFormat),
      dateFormat,
      locale,
      loanType,
    };
    delete loansAccountData.isValid;
    if (loansAccountData.syncRepaymentsWithMeeting) {
      loansAccountData.calendarId = this.loansAccountProductTemplate.calendarOptions[0].id;
      delete loansAccountData.syncRepaymentsWithMeeting;
    }

    if (loansAccountData.recalculationRestFrequencyDate) {
      loansAccountData.recalculationRestFrequencyDate = this.dateUtils.formatDate(
        this.loansAccount.recalculationRestFrequencyDate,
        dateFormat,
      );
    }

    if (loansAccountData.interestCalculationPeriodType === 0) {
      loansAccountData.allowPartialPeriodInterestCalcualtion = false;
    }
    if (!(loansAccountData.isFloatingInterestRate === false)) {
      delete loansAccountData.isFloatingInterestRate;
    }
    loansAccountData.principal = loansAccountData.principalAmount;
    delete loansAccountData.principalAmount;
    delete loansAccountData.multiDisburseLoan;
    this.isSubmitting = true;
    this.loansService
      .updateLoansAccount(this.loanId, loansAccountData)
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe((response: any) => {
        this.isSubmitted = true;
        const navigate = () => this.router.navigate(['../'], { relativeTo: this.route });
        if (this.draftPanel) {
          void this.draftPanel.finishSubmission(navigate);
        } else {
          navigate();
        }
      });
  }
}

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
import { FixedDepositAccountInterestRateChartStepComponent } from '../fixed-deposit-account-stepper/fixed-deposit-account-interest-rate-chart-step/fixed-deposit-account-interest-rate-chart-step.component';
/** Angular Imports */
import { ChangeDetectorRef, Component, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

/** Custom Services */
import { FixedDepositsService } from '../fixed-deposits.service';
import { SettingsService } from 'app/settings/settings.service';

/** Custom Components */
import { FixedDepositAccountDetailsStepComponent } from '../fixed-deposit-account-stepper/fixed-deposit-account-details-step/fixed-deposit-account-details-step.component';
import { FixedDepositAccountCurrencyStepComponent } from '../fixed-deposit-account-stepper/fixed-deposit-account-currency-step/fixed-deposit-account-currency-step.component';
import { FixedDepositAccountTermsStepComponent } from '../fixed-deposit-account-stepper/fixed-deposit-account-terms-step/fixed-deposit-account-terms-step.component';
import { FixedDepositAccountSettingsStepComponent } from '../fixed-deposit-account-stepper/fixed-deposit-account-settings-step/fixed-deposit-account-settings-step.component';
import { FixedDepositAccountChargesStepComponent } from '../fixed-deposit-account-stepper/fixed-deposit-account-charges-step/fixed-deposit-account-charges-step.component';
import { Dates } from 'app/core/utils/dates';

/**
 * Edit Fixed Deposit Account Component
 */
@Component({
  selector: 'mifosx-edit-fixed-deposit-account',
  templateUrl: './edit-fixed-deposit-account.component.html',
  styleUrls: ['./edit-fixed-deposit-account.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditFixedDepositAccountComponent {
  @ViewChild(ApplicationDraftsComponent) draftPanel: ApplicationDraftsComponent;
  @ViewChild(FixedDepositAccountInterestRateChartStepComponent, { static: true })
  fixedDepositAccountInterestRateChartStep: FixedDepositAccountInterestRateChartStepComponent;
  isSubmitting = false;
  isSubmitted = false;
  @ViewChild('fixedDepositAccountStepper') draftStepper: MatStepper;

  /** Fixed Deposits Account Details Step */
  @ViewChild(FixedDepositAccountDetailsStepComponent, { static: true })
  fixedDepositsAccountDetailsStep: FixedDepositAccountDetailsStepComponent;
  /** Fixed Deposits Account Currency Step */
  @ViewChild(FixedDepositAccountCurrencyStepComponent, { static: true })
  fixedDepositAccountCurrencyStep: FixedDepositAccountCurrencyStepComponent;
  /** Fixed Deposits Account Terms Step */
  @ViewChild(FixedDepositAccountTermsStepComponent, { static: true })
  fixedDepositAccountTermsStep: FixedDepositAccountTermsStepComponent;
  /** Fixed Deposits Account Settings Step */
  @ViewChild(FixedDepositAccountSettingsStepComponent, { static: true })
  fixedDepositAccountSettingsStep: FixedDepositAccountSettingsStepComponent;
  /** Fixed Deposits Account Charges Step */
  @ViewChild(FixedDepositAccountChargesStepComponent, { static: true })
  fixedDepositAccountChargesStep: FixedDepositAccountChargesStepComponent;

  /** Fixed Deposits Account Template */
  fixedDepositsAccountAndTemplate: any;
  /** Fixed Deposit Account Product Template */
  fixedDepositsAccountProductTemplate: any;
  captureDraft = (): { step: number; state: any } => ({
    step: this.draftStepper.selectedIndex,
    state: {
      details: this.fixedDepositAccountDetailsForm.getRawValue(),
      terms: {
        values: this.fixedDepositAccountTermsForm.getRawValue(),
        currency: this.fixedDepositAccountCurrencyForm.getRawValue(),
        settings: this.fixedDepositAccountSettingsForm.getRawValue(),
        customRate: this.fixedDepositAccountCustomRateForm.getRawValue(),
      },
      charges: this.fixedDepositAccountChargesStep.chargesDataSource,
      collateral: [],
      disbursements: [],
      datatables: {},
    },
  })
  restoreDraft = async (saved: any) => {
    const fresh: any = await firstDraftValue(
      this.fixedDepositsService.getFixedDepositsAccountAndTemplate(this.draftScope.entityId),
    );
    if (Number(fresh.status?.id) !== 100) {
      throw new DraftRestoreError('Fixed deposit: this application is no longer pending. Refresh before editing.');
    }
    const state = saved.state;
    requireCurrentProduct(fresh.productOptions, state.details.productId);
    const product: any = state.details.productId
      ? await firstDraftValue(
          this.fixedDepositsService.getFixedDepositsAccountTemplate(String(fresh.clientId), state.details.productId),
        )
      : null;
    const accounts = await this.fixedDepositsAccountDetailsStep.draftFundingAccounts(product, state.details);
    this.fixedDepositsAccountAndTemplate = fresh;
    this.fixedDepositAccountDetailsForm.reset({}, { emitEvent: false });
    this.fixedDepositAccountTermsForm.reset({}, { emitEvent: false });
    this.fixedDepositAccountCurrencyForm.reset({}, { emitEvent: false });
    this.fixedDepositAccountSettingsForm.reset({}, { emitEvent: false });
    this.fixedDepositAccountCustomRateForm.reset({}, { emitEvent: false });
    this.fixedDepositsAccountProductTemplate = product;
    this.fixedDepositsAccountDetailsStep.restoreDraftProduct(product, accounts);
    this.changeDetector.detectChanges();
    restoreApplicationForm(this.fixedDepositAccountDetailsForm, state.details, true);
    restoreApplicationForm(this.fixedDepositAccountTermsForm, state.terms.values);
    restoreApplicationForm(this.fixedDepositAccountCurrencyForm, state.terms.currency);
    restoreApplicationForm(this.fixedDepositAccountSettingsForm, state.terms.settings);
    restoreApplicationForm(this.fixedDepositAccountCustomRateForm, state.terms.customRate);
    this.fixedDepositAccountChargesStep.chargesDataSource = state.charges;
    this.fixedDepositAccountChargesStep.pristine = false;
    this.changeDetector.detectChanges();
    this.draftStepper.selectedIndex = product ? Math.min(saved.step, this.draftStepper.steps.length - 1) : 0;
  }
  get fixedDepositAccountCustomRateForm() {
    return this.fixedDepositAccountInterestRateChartStep.customInterestRate;
  }
  get draftScope(): ApplicationDraftScope {
    return { workflow: 'fixed-deposit', context: 'account', entityId: Number(this.fixedDepositsAccountAndTemplate.id) };
  }

  /**
   * Fetches FD account template from `resolve`
   * @param {ActivatedRoute} route Activated Route
   * @param {Router} router Router
   * @param {Dates} dateUtils Date Utils
   * @param {FixedDepositsService} fixedDepositsService Fixed Deposits Service
   * @param {SettingsService} settingsService Settings Service
   */
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private dateUtils: Dates,
    private fixedDepositsService: FixedDepositsService,
    private settingsService: SettingsService,
    private changeDetector: ChangeDetectorRef,
  ) {
    this.route.data.subscribe((data: { fixedDepositsAccountAndTemplate: any }) => {
      this.fixedDepositsAccountAndTemplate = data.fixedDepositsAccountAndTemplate;
    });
  }

  /**
   * Retrieves Fixed Deposit Account Details Form Data
   */
  get fixedDepositAccountDetailsForm() {
    return this.fixedDepositsAccountDetailsStep.fixedDepositAccountDetailsForm;
  }

  /**
   * Retrieves Fixed Deposit Account Currency Form Data
   */
  get fixedDepositAccountCurrencyForm() {
    return this.fixedDepositAccountCurrencyStep.fixedDepositAccountCurrencyForm;
  }

  /**
   * Retrieves Fixed Deposit Account Terms Form Data
   */
  get fixedDepositAccountTermsForm() {
    return this.fixedDepositAccountTermsStep.fixedDepositAccountTermsForm;
  }

  /**
   * Retrieves Fixed Deposit Account Settings Form Data
   */
  get fixedDepositAccountSettingsForm() {
    return this.fixedDepositAccountSettingsStep.fixedDepositAccountSettingsForm;
  }

  /**
   * Checks if stepper is valid and not pristine.
   */
  get fixedDepositAccountFormValidAndNotPristine() {
    return (
      this.fixedDepositsAccountDetailsStep.canContinue &&
      this.fixedDepositAccountTermsForm.valid &&
      this.fixedDepositAccountSettingsForm.valid &&
      (!this.fixedDepositAccountDetailsForm.pristine ||
        !this.fixedDepositAccountTermsForm.pristine ||
        !this.fixedDepositAccountSettingsForm.pristine ||
        !this.fixedDepositAccountChargesStep.pristine)
    );
  }

  /**
   * Creates the fixed deposit account object.
   */
  get fixedDepositAccount() {
    return {
      ...this.fixedDepositsAccountDetailsStep.fixedDepositAccountDetails,
      ...this.fixedDepositAccountTermsStep.fixedDepositAccountTerms,
      ...this.fixedDepositAccountSettingsStep.fixedDepositAccountSettings,
      ...this.fixedDepositAccountChargesStep.fixedDepositAccountCharges,
    };
  }

  /**
   * Sets fixed deposits account product template.
   * @param {any} $event API response
   */
  setTemplate($event: any) {
    this.fixedDepositsAccountProductTemplate = $event;
  }

  /**
   * Submits the fixed deposit form and creates a new fixed deposit account
   */
  submit() {
    if (
      this.isSubmitting ||
      this.isSubmitted ||
      this.draftPanel?.busy ||
      this.draftPanel?.candidate ||
      !this.fixedDepositAccountFormValidAndNotPristine
    ) {
      return;
    }
    const locale = this.settingsService.language.code;
    const dateFormat = this.settingsService.dateFormat;
    const monthDayFormat = 'dd MMMM';
    const fixedDepositAccount = {
      ...this.fixedDepositAccount,
      clientId: this.fixedDepositsAccountAndTemplate.clientId,
      charges: this.fixedDepositAccount.charges.map((charge: any) => ({
        chargeId: charge.id,
        amount: charge.amount,
        dueDate: charge.dueDate && this.dateUtils.formatDate(charge.dueDate, dateFormat),
        feeOnMonthDay:
          charge.feeOnMonthDay && this.dateUtils.formatDate([2000].concat(charge.feeOnMonthDay), monthDayFormat),
        feeInterval: charge.feeInterval,
      })),
      submittedOnDate: this.dateUtils.formatDate(this.fixedDepositAccount.submittedOnDate, dateFormat),
      charts: [{ chartSlabs: this.fixedDepositsAccountProductTemplate.accountChart.chartSlabs }],
      dateFormat,
      monthDayFormat,
      locale,
    };
    this.isSubmitting = true;
    this.fixedDepositsService
      .updateFixedDepositAccount(this.fixedDepositsAccountAndTemplate.id, fixedDepositAccount)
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

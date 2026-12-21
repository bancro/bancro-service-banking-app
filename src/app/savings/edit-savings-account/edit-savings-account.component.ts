import { MatStepper } from '@angular/material/stepper';
import { finalize } from 'rxjs/operators';
import { ApplicationDraftsComponent } from 'app/shared/application-drafts/application-drafts.component';
import { ApplicationDraftScope } from 'app/shared/application-drafts/application-drafts.service';
import {
  DraftRestoreError,
  firstDraftValue,
  requireCurrentProduct,
  restoreApplicationForm,
} from 'app/shared/application-drafts/application-draft-forms';
/** Angular Imports */
import { ChangeDetectorRef, Component, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

/** Custom Components */
import { SavingsAccountDetailsStepComponent } from '../savings-account-stepper/savings-account-details-step/savings-account-details-step.component';
import { SavingsAccountTermsStepComponent } from '../savings-account-stepper/savings-account-terms-step/savings-account-terms-step.component';
import { SavingsAccountChargesStepComponent } from '../savings-account-stepper/savings-account-charges-step/savings-account-charges-step.component';

/** Custom Services */
import { SavingsService } from '../savings.service';
import { SettingsService } from 'app/settings/settings.service';
import { Dates } from 'app/core/utils/dates';

/**
 * Edit Savings Account Component
 */
@Component({
  selector: 'mifosx-edit-savings-account',
  templateUrl: './edit-savings-account.component.html',
  styleUrls: ['./edit-savings-account.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditSavingsAccountComponent {
  @ViewChild(ApplicationDraftsComponent) draftPanel: ApplicationDraftsComponent;
  @ViewChild('savingProductStepper') draftStepper: MatStepper;
  isSubmitting = false;
  isSubmitted = false;

  /** Savings Account Template */
  savingsAccountAndTemplate: any;
  /** Savings Account Product Template */
  savingsAccountProductTemplate: any;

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
      datatables: {},
    },
  })
  restoreDraft = async (saved: any) => {
    const fresh = await firstDraftValue(
      this.savingsService.getSavingsAccountAndTemplate(String(this.draftScope.entityId), true),
    );
    if (!fresh.status?.submittedAndPendingApproval) {
      throw new DraftRestoreError(
        'Savings account: this application is no longer pending. Refresh the account before making changes.',
      );
    }
    requireCurrentProduct(fresh.productOptions, saved.state.details.productId);
    const product = await firstDraftValue(
      this.savingsService.getSavingsAccountTemplate(
        String(fresh.clientId || fresh.groupId),
        saved.state.details.productId,
        !fresh.clientId,
      ),
    );
    // All access and product checks complete before replacing any unsaved entries.
    this.savingsAccountDetailsForm.reset({}, { emitEvent: false });
    this.savingsAccountTermsForm.reset({}, { emitEvent: false });
    this.savingsAccountAndTemplate = fresh;
    this.savingsAccountProductTemplate = product;
    this.savingsAccountDetailsStep.fieldOfficerData = product.fieldOfficerOptions || [];
    this.savingsAccountDetailsStep.savingsProductSelected = true;
    this.changeDetector.detectChanges();
    restoreApplicationForm(this.savingsAccountDetailsForm, saved.state.details, true);
    restoreApplicationForm(this.savingsAccountTermsForm, saved.state.terms);
    this.savingsAccountChargesStep.chargesDataSource = saved.state.charges;
    this.savingsAccountChargesStep.pristine = false;
    this.changeDetector.detectChanges();
    this.draftStepper.selectedIndex = Math.min(saved.step, this.draftStepper.steps.length - 1);
  }
  get draftScope(): ApplicationDraftScope {
    return { workflow: 'savings', context: 'account', entityId: Number(this.savingsAccountAndTemplate.id) };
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
    private changeDetector: ChangeDetectorRef,
  ) {
    this.route.data.subscribe((data: { savingsAccountAndTemplate: any }) => {
      this.savingsAccountAndTemplate = data.savingsAccountAndTemplate;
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
   * Checks validity and pristinity of overall savings account form .
   */
  get savingsAccountFormValidAndNotPristine() {
    return (
      this.savingsAccountDetailsForm.valid &&
      this.savingsAccountTermsForm.valid &&
      (!this.savingsAccountDetailsForm.pristine ||
        !this.savingsAccountTermsForm.pristine ||
        !this.savingsAccountChargesStep.pristine)
    );
  }

  /**
   * Retrieves savings account object.
   */
  get savingsAccount() {
    return {
      ...this.savingsAccountDetailsStep.savingsAccountDetails,
      ...this.savingsAccountTermsStep.savingsAccountTerms,
      ...this.savingsAccountChargesStep.savingsAccountCharges,
    };
  }

  /**
   * Sets savings account product template.
   * @param {any} $event API response
   */
  setTemplate($event: any) {
    this.savingsAccountProductTemplate = $event;
  }

  /**
   * Creates a new share account.
   */
  submit() {
    if (
      this.isSubmitting ||
      this.isSubmitted ||
      this.draftPanel?.busy ||
      this.draftPanel?.candidate ||
      !this.savingsAccountFormValidAndNotPristine
    ) {
      return;
    }
    // TODO: Update once language and date settings are setup
    const locale = this.settingsService.language.code;
    const dateFormat = this.settingsService.dateFormat;
    const monthDayFormat = 'dd MMMM';
    const savingsAccount = {
      ...this.savingsAccount,
      charges: this.savingsAccount.charges.map((charge: any) => ({
        chargeId: charge.id,
        amount: charge.amount,
        dueDate: this.dateUtils.formatDate(charge.dueDate, dateFormat),
        feeOnMonthDay: this.dateUtils.formatDate(charge.feeOnMonthDay, dateFormat),
        feeInterval: charge.feeInterval,
      })),
      submittedOnDate: this.dateUtils.formatDate(this.savingsAccount.submittedOnDate, dateFormat),
      dateFormat,
      monthDayFormat,
      locale,
    };
    if (this.savingsAccountAndTemplate.clientId) {
      savingsAccount.clientId = this.savingsAccountAndTemplate.clientId;
    } else {
      savingsAccount.groupId = this.savingsAccountAndTemplate.groupId;
    }
    this.isSubmitting = true;
    this.savingsService
      .updateSavingsAccount(this.savingsAccountAndTemplate.id, savingsAccount)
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

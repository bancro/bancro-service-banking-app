import { ApplicationDraftsComponent } from 'app/shared/application-drafts/application-drafts.component';
import { finalize } from 'rxjs/operators';
/** Angular Imports */
import { ChangeDetectorRef, Component, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { MatStepper } from '@angular/material/stepper';
import { firstDraftValue } from 'app/shared/application-drafts/application-draft-forms';
import { ApplicationDraftScope } from 'app/shared/application-drafts/application-drafts.service';
import { requireCurrentProduct, restoreApplicationForm } from 'app/shared/application-drafts/application-draft-forms';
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
 * Create Savings Account Component
 */
@Component({
  selector: 'mifosx-create-savings-account',
  templateUrl: './create-savings-account.component.html',
  styleUrls: ['./create-savings-account.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateSavingsAccountComponent {
  @ViewChild(ApplicationDraftsComponent) draftPanel: ApplicationDraftsComponent;
  isSubmitted = false;
  isSubmitting = false;

  @ViewChild('savingProductStepper') draftStepper: MatStepper;

  /** Savings Account Template */
  savingsAccountTemplate: any;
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
    const state = saved.state;
    requireCurrentProduct(this.savingsAccountTemplate.productOptions, state.details.productId);
    const product: any = state.details.productId
      ? await firstDraftValue(
          this.savingsService.getSavingsAccountTemplate(
            String(this.draftScope.entityId),
            state.details.productId,
            this.draftScope.context === 'group',
          ),
        )
      : null;
    this.savingsAccountDetailsForm.reset({}, { emitEvent: false });
    this.savingsAccountTermsForm.reset({}, { emitEvent: false });
    this.savingsAccountProductTemplate = product;
    this.savingsAccountDetailsStep.fieldOfficerData = product?.fieldOfficerOptions || [];
    this.savingsAccountDetailsStep.savingsProductSelected = !!product;
    this.changeDetector.detectChanges();
    restoreApplicationForm(this.savingsAccountDetailsForm, state.details, true);
    restoreApplicationForm(this.savingsAccountTermsForm, state.terms);
    this.savingsAccountChargesStep.chargesDataSource = state.charges;
    this.changeDetector.detectChanges();
    this.draftStepper.selectedIndex = Math.min(saved.step, this.draftStepper.steps.length - 1);
  }
  get draftScope(): ApplicationDraftScope {
    return {
      workflow: 'savings',
      context: this.savingsAccountTemplate.clientId ? 'client' : 'group',
      entityId: Number(this.savingsAccountTemplate.clientId || this.savingsAccountTemplate.groupId),
    };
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
    this.route.data.subscribe((data: { savingsAccountTemplate: any }) => {
      this.savingsAccountTemplate = data.savingsAccountTemplate;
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
   * Checks validity of overall savings account form.
   */
  get savingsAccountFormValid() {
    return this.savingsAccountDetailsForm.valid && this.savingsAccountTermsForm.valid;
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
  private finishDraftSubmission(response: any, navigate: () => void) {
    this.isSubmitted = true;
    const afterCleanup = () =>
      response.resourceId || response.savingsId || response?.data?.resourceId || response?.data?.data?.resourceId
        ? navigate()
        : this.router.navigate([
            this.draftScope.context === 'group' ? '/groups' : '/clients',
            this.draftScope.entityId,
          ]);
    if (this.draftPanel) {
      void this.draftPanel.finishSubmission(afterCleanup);
    } else {
      afterCleanup();
    }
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
    if (this.isSubmitting || this.isSubmitted || this.draftPanel?.busy || this.draftPanel?.candidate) {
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
        dueDate: charge.dueDate,
        feeOnMonthDay: charge.feeOnMonthDay,
        feeInterval: charge.feeInterval,
      })),
      submittedOnDate: this.dateUtils.formatDate(this.savingsAccount.submittedOnDate, dateFormat),
      dateFormat,
      monthDayFormat,
      locale,
    };
    if (this.savingsAccountTemplate.clientId) {
      savingsAccount.clientId = this.savingsAccountTemplate.clientId;
    } else {
      savingsAccount.groupId = this.savingsAccountTemplate.groupId;
    }
    this.isSubmitting = true;
    this.savingsService
      .createSavingsAccount(savingsAccount)
      .pipe(
        finalize(() => {
          this.isSubmitting = false;
        }),
      )
      .subscribe((response: any) => {
        this.finishDraftSubmission(response, () =>
          this.router.navigate(['../', response.resourceId], { relativeTo: this.route }),
        );
      });
  }
}

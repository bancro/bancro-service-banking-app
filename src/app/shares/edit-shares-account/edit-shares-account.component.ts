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
/** Angular Imports */
import { ChangeDetectorRef, Component, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

/** Custom Components */
import { SharesAccountDetailsStepComponent } from '../shares-account-stepper/shares-account-details-step/shares-account-details-step.component';
import { SharesAccountTermsStepComponent } from '../shares-account-stepper/shares-account-terms-step/shares-account-terms-step.component';
import { SharesAccountChargesStepComponent } from '../shares-account-stepper/shares-account-charges-step/shares-account-charges-step.component';

/** Custom Services */
import { SharesService } from '../shares.service';
import { SettingsService } from 'app/settings/settings.service';
import { Dates } from 'app/core/utils/dates';

/**
 * Edit Shares Account Component
 */
@Component({
  selector: 'mifosx-edit-shares-account',
  templateUrl: './edit-shares-account.component.html',
  styleUrls: ['./edit-shares-account.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditSharesAccountComponent {
  @ViewChild(ApplicationDraftsComponent) draftPanel: ApplicationDraftsComponent;
  isSubmitting = false;
  isSubmitted = false;
  @ViewChild('shareProductStepper') draftStepper: MatStepper;

  /** Shares Account and Template */
  sharesAccountAndTemplate: any;
  /** Shares Account Product Template */
  sharesAccountProductTemplate: any;

  /** Shares Account Details Step */
  @ViewChild(SharesAccountDetailsStepComponent, { static: true })
  sharesAccountDetailsStep: SharesAccountDetailsStepComponent;
  /** Shares Account Terms Step */
  @ViewChild(SharesAccountTermsStepComponent, { static: true }) sharesAccountTermsStep: SharesAccountTermsStepComponent;
  /** Shares Account Charges Step */
  @ViewChild(SharesAccountChargesStepComponent, { static: true })
  sharesAccountChargesStep: SharesAccountChargesStepComponent;
  captureDraft = (): { step: number; state: any } => ({
    step: this.draftStepper.selectedIndex,
    state: {
      details: this.sharesAccountDetailsForm.getRawValue(),
      terms: {
        values: this.sharesAccountTermsForm.getRawValue(),
      },
      charges: this.sharesAccountChargesStep.chargesDataSource,
      collateral: [],
      disbursements: [],
      datatables: {},
    },
  })
  restoreDraft = async (saved: any) => {
    const fresh: any = await firstDraftValue(
      this.sharesService.getSharesAccountData(String(this.draftScope.entityId), true),
    );
    if (Number(fresh.status?.id) !== 100) {
      throw new DraftRestoreError('Account: this application is no longer pending. Refresh before editing.');
    }
    const state = saved.state;
    requireCurrentProduct(fresh.productOptions, state.details.productId);
    const product: any = state.details.productId
      ? await firstDraftValue(
          this.sharesService.getSharesAccountTemplate(String(fresh.clientId), state.details.productId),
        )
      : null;
    const savingsId = state.terms.values?.savingsAccountId;
    if (
      savingsId &&
      !product?.clientSavingsAccounts?.some((account: any) => Number(account.id) === Number(savingsId))
    ) {
      throw new DraftRestoreError('Savings account: the saved account is no longer eligible for this share product.');
    }

    this.sharesAccountAndTemplate = fresh;
    this.sharesAccountDetailsForm.reset({}, { emitEvent: false });
    this.sharesAccountTermsForm.reset({}, { emitEvent: false });
    this.sharesAccountProductTemplate = product;

    this.changeDetector.detectChanges();
    restoreApplicationForm(this.sharesAccountDetailsForm, state.details, true);
    restoreApplicationForm(this.sharesAccountTermsForm, state.terms.values);
    this.sharesAccountChargesStep.chargesDataSource = state.charges;
    this.sharesAccountChargesStep.pristine = false;
    this.changeDetector.detectChanges();
    this.draftStepper.selectedIndex = product ? Math.min(saved.step, this.draftStepper.steps.length - 1) : 0;
  }
  get draftScope(): ApplicationDraftScope {
    return { workflow: 'shares', context: 'account', entityId: Number(this.sharesAccountAndTemplate.id) };
  }

  /**
   * Fetches shares account template from `resolve`
   * @param {ActivatedRoute} route Activated Route
   * @param {Router} router Router
   * @param {Dates} dateUtils Date Utils
   * @param {SharesService} sharesService Shares Service
   * @param {SettingsService} settingsService Settings Service
   */
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private dateUtils: Dates,
    private sharesService: SharesService,
    private settingsService: SettingsService,
    private changeDetector: ChangeDetectorRef,
  ) {
    this.route.data.subscribe((data: { sharesAccountAndTemplate: any }) => {
      this.sharesAccountAndTemplate = data.sharesAccountAndTemplate;
    });
  }

  /**
   * Retrieves shares account details form.
   */
  get sharesAccountDetailsForm() {
    return this.sharesAccountDetailsStep.sharesAccountDetailsForm;
  }

  /**
   * Retrieves shares account terms form.
   */
  get sharesAccountTermsForm() {
    return this.sharesAccountTermsStep.sharesAccountTermsForm;
  }

  /**
   * Checks validity and pristinity of overall shares account form .
   */
  get sharesAccountFormValidAndNotPristine() {
    return (
      this.sharesAccountDetailsForm.valid &&
      this.sharesAccountTermsForm.valid &&
      (!this.sharesAccountDetailsForm.pristine ||
        !this.sharesAccountTermsForm.pristine ||
        !this.sharesAccountChargesStep.pristine)
    );
  }

  /**
   * Retrieves shares account object.
   */
  get sharesAccount() {
    return {
      ...this.sharesAccountDetailsStep.sharesAccountDetails,
      ...this.sharesAccountTermsStep.sharesAccountTerms,
      ...this.sharesAccountChargesStep.sharesAccountCharges,
    };
  }

  /**
   * Sets shares account product template.
   * @param {any} $event API response
   */
  setTemplate($event: any) {
    this.sharesAccountProductTemplate = $event;
  }

  /**
   * Updates a share account.
   */
  submit() {
    if (this.isSubmitting || this.isSubmitted || this.draftPanel?.busy || this.draftPanel?.candidate) {
      return;
    }
    // TODO: Update once language and date settings are setup
    const locale = this.settingsService.language.code;
    const dateFormat = this.settingsService.dateFormat;
    const sharesAccount = {
      ...this.sharesAccount,
      clientId: this.sharesAccountAndTemplate.clientId,
      charges: this.sharesAccount.charges.map((charge: any) => ({ chargeId: charge.chargeId, amount: charge.amount })),
      applicationDate: this.dateUtils.formatDate(this.sharesAccount.applicationDate, dateFormat),
      submittedDate: this.dateUtils.formatDate(this.sharesAccount.submittedDate, dateFormat),
      unitPrice: this.sharesAccountTermsForm.get('unitPrice').value,
      dateFormat,
      locale,
    };
    this.isSubmitting = true;
    this.sharesService
      .updateSharesAccount(this.sharesAccountAndTemplate.id, sharesAccount)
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

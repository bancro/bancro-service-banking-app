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
import { ChangeDetectorRef, Component, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

/** Custom Services */
import { RecurringDepositsService } from '../recurring-deposits.service';
import { SettingsService } from 'app/settings/settings.service';

/** Step Components */
import { RecurringDepositsAccountDetailsStepComponent } from '../recurring-deposits-account-stepper/recurring-deposits-account-details-step/recurring-deposits-account-details-step.component';
import { RecurringDepositsAccountTermsStepComponent } from '../recurring-deposits-account-stepper/recurring-deposits-account-terms-step/recurring-deposits-account-terms-step.component';
import { RecurringDepositsAccountCurrencyStepComponent } from '../recurring-deposits-account-stepper/recurring-deposits-account-currency-step/recurring-deposits-account-currency-step.component';
import { RecurringDepositsAccountSettingsStepComponent } from '../recurring-deposits-account-stepper/recurring-deposits-account-settings-step/recurring-deposits-account-settings-step.component';
import { RecurringDepositsAccountChargesStepComponent } from '../recurring-deposits-account-stepper/recurring-deposits-account-charges-step/recurring-deposits-account-charges-step.component';
import { Dates } from 'app/core/utils/dates';

/**
 * Edit new recurring deposit account
 */
@Component({
  selector: 'mifosx-edit-recurring-deposit-account',
  templateUrl: './edit-recurring-deposit-account.component.html',
  styleUrls: ['./edit-recurring-deposit-account.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditRecurringDepositAccountComponent implements OnInit {
  @ViewChild(ApplicationDraftsComponent) draftPanel: ApplicationDraftsComponent;
  isSubmitting = false;
  isSubmitted = false;
  @ViewChild('recurringDepositAccountStepper') draftStepper: MatStepper;

  /** Imports all the step component */
  @ViewChild(RecurringDepositsAccountDetailsStepComponent, { static: true })
  recurringDepositsAccountDetailsStep: RecurringDepositsAccountDetailsStepComponent;
  @ViewChild(RecurringDepositsAccountCurrencyStepComponent, { static: true })
  recurringDepositAccountCurrencyStep: RecurringDepositsAccountCurrencyStepComponent;
  @ViewChild(RecurringDepositsAccountTermsStepComponent, { static: true })
  recurringDepositAccountTermsStep: RecurringDepositsAccountTermsStepComponent;
  @ViewChild(RecurringDepositsAccountSettingsStepComponent, { static: true })
  recurringDepositAccountSettingsStep: RecurringDepositsAccountSettingsStepComponent;
  @ViewChild(RecurringDepositsAccountChargesStepComponent, { static: true })
  recurringDepositAccountChargesStep: RecurringDepositsAccountChargesStepComponent;

  /** Recurring Deposits Account And Template */
  recurringDepositsAccountAndTemplate: any;
  /** Recurring Deposit Account Product Template */
  recurringDepositsAccountProductTemplate: any;
  captureDraft = (): { step: number; state: any } => ({
    step: this.draftStepper.selectedIndex,
    state: {
      details: this.recurringDepositAccountDetailsForm.getRawValue(),
      terms: {
        values: this.recurringDepositAccountTermsForm.getRawValue(),
        currency: this.recurringDepositAccountCurrencyForm.getRawValue(),
        settings: this.recurringDepositAccountSettingsForm.getRawValue(),
      },
      charges: this.recurringDepositAccountChargesStep.chargesDataSource,
      collateral: [],
      disbursements: [],
      datatables: {},
    },
  })
  restoreDraft = async (saved: any) => {
    const fresh: any = await firstDraftValue(
      this.recurringDepositsService.getRecurringDepositsAccountAndTemplate(this.draftScope.entityId),
    );
    if (Number(fresh.status?.id) !== 100) {
      throw new DraftRestoreError('Account: this application is no longer pending. Refresh before editing.');
    }
    const state = saved.state;
    requireCurrentProduct(fresh.productOptions, state.details.productId);
    const product: any = state.details.productId
      ? await firstDraftValue(
          this.recurringDepositsService.getRecurringDepositsAccountTemplate(
            String(fresh.clientId),
            state.details.productId,
          ),
        )
      : null;

    this.recurringDepositsAccountAndTemplate = fresh;
    this.recurringDepositAccountDetailsForm.reset({}, { emitEvent: false });
    this.recurringDepositAccountTermsForm.reset({}, { emitEvent: false });
    this.recurringDepositAccountCurrencyForm.reset({}, { emitEvent: false });
    this.recurringDepositAccountSettingsForm.reset({}, { emitEvent: false });
    this.recurringDepositsAccountProductTemplate = product;
    this.recurringDepositsAccountDetailsStep.fieldOfficerData = product?.fieldOfficerOptions || [];
    this.changeDetector.detectChanges();
    restoreApplicationForm(this.recurringDepositAccountDetailsForm, state.details, true);
    restoreApplicationForm(this.recurringDepositAccountTermsForm, state.terms.values);
    restoreApplicationForm(this.recurringDepositAccountCurrencyForm, state.terms.currency);
    restoreApplicationForm(this.recurringDepositAccountSettingsForm, state.terms.settings);
    this.recurringDepositAccountChargesStep.chargesDataSource = state.charges;
    this.recurringDepositAccountChargesStep.pristine = false;
    this.changeDetector.detectChanges();
    this.draftStepper.selectedIndex = product ? Math.min(saved.step, this.draftStepper.steps.length - 1) : 0;
  }
  get draftScope(): ApplicationDraftScope {
    return {
      workflow: 'recurring-deposit',
      context: 'account',
      entityId: Number(this.recurringDepositsAccountAndTemplate.id),
    };
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private dateUtils: Dates,
    private recurringDepositsService: RecurringDepositsService,
    private settingsService: SettingsService,
    private changeDetector: ChangeDetectorRef,
  ) {
    this.route.data.subscribe((data: { recurringDepositsAccountAndTemplate: any }) => {
      this.recurringDepositsAccountAndTemplate = data.recurringDepositsAccountAndTemplate;
    });
  }

  /** Get Recurring Deposit Account Details Form Data */
  get recurringDepositAccountDetailsForm() {
    return this.recurringDepositsAccountDetailsStep.recurringDepositAccountDetailsForm;
  }

  /** Get Recurring Deposit Account Currency Form Data */
  get recurringDepositAccountCurrencyForm() {
    return this.recurringDepositAccountCurrencyStep.recurringDepositAccountCurrencyForm;
  }

  /** Get Recurring Deposit Account Terms Form Data */
  get recurringDepositAccountTermsForm() {
    return this.recurringDepositAccountTermsStep.recurringDepositAccountTermsForm;
  }

  /** Get Recurring Deposit Account Settings Form Data */
  get recurringDepositAccountSettingsForm() {
    return this.recurringDepositAccountSettingsStep.recurringDepositAccountSettingsForm;
  }

  // Checks if stepper is valid and not pristine.
  get recurringDepositAccountFormValidAndNotPristine() {
    return (
      this.recurringDepositAccountDetailsForm.valid &&
      this.recurringDepositAccountTermsForm.valid &&
      this.recurringDepositAccountSettingsForm.valid &&
      (!this.recurringDepositAccountDetailsForm.pristine ||
        !this.recurringDepositAccountTermsForm.pristine ||
        !this.recurringDepositAccountSettingsForm.pristine ||
        !this.recurringDepositAccountChargesStep.pristine)
    );
  }

  /** Retrieves Data of all the forms */
  get recurringDepositAccountData() {
    return {
      ...this.recurringDepositsAccountDetailsStep.recurringDepositAccountDetails,
      ...this.recurringDepositAccountCurrencyStep.recurringDepositAccountCurrency,
      ...this.recurringDepositAccountTermsStep.recurringDepositAccountTerms,
      ...this.recurringDepositAccountSettingsStep.recurringDepositAccountSettings,
      ...this.recurringDepositAccountChargesStep.recurringDepositAccountCharges,
    };
  }

  /** Retrieves Data of all forms except Currency to submit the data */
  get recurringDepositAccount() {
    return {
      ...this.recurringDepositsAccountDetailsStep.recurringDepositAccountDetails,
      ...this.recurringDepositAccountTermsStep.recurringDepositAccountTerms,
      ...this.recurringDepositAccountSettingsStep.recurringDepositAccountSettings,
      ...this.recurringDepositAccountChargesStep.recurringDepositAccountCharges,
    };
  }

  /**
   * Sets recurring deposits account product template.
   * @param {any} $event API response
   */
  setTemplate($event: any) {
    this.recurringDepositsAccountProductTemplate = $event;
  }

  ngOnInit() {}

  /**
   * Submits the recurring deposit form to create a new recurring deposit account
   */
  submit() {
    if (this.isSubmitting || this.isSubmitted || this.draftPanel?.busy || this.draftPanel?.candidate) {
      return;
    }
    const locale = this.settingsService.language.code;
    const dateFormat = this.settingsService.dateFormat;
    const monthDayFormat = 'dd MMMM';
    const recurringDepositAccount = {
      ...this.recurringDepositAccount,
      clientId: this.recurringDepositsAccountAndTemplate.clientId,
      charges: this.recurringDepositAccount.charges.map((charge: any) => ({
        chargeId: charge.id,
        amount: charge.amount,
        dueDate: charge.dueDate && this.dateUtils.formatDate(charge.dueDate, dateFormat),
        feeOnMonthDay: charge.feeOnMonthDay,
        feeInterval: charge.feeInterval,
      })),
      isCalendarInherited: this.recurringDepositAccount.recurringDepositAccount
        ? this.recurringDepositAccount.recurringDepositAccount
        : false,
      submittedOnDate: this.dateUtils.formatDate(this.recurringDepositAccount.submittedOnDate, dateFormat),
      expectedFirstDepositOnDate: this.dateUtils.formatDate(
        this.recurringDepositAccount.expectedFirstDepositOnDate,
        dateFormat,
      ),
      dateFormat,
      monthDayFormat,
      locale,
    };

    this.isSubmitting = true;
    this.recurringDepositsService
      .updateRecurringDepositAccount(this.recurringDepositsAccountAndTemplate.id, recurringDepositAccount)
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

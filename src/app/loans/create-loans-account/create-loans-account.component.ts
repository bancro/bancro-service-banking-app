import { ApplicationDraftsComponent } from 'app/shared/application-drafts/application-drafts.component';
import { finalize } from 'rxjs/operators';
/** Angular Imports */
import {
  ChangeDetectorRef,
  Component,
  OnInit,
  QueryList,
  ViewChild,
  ViewChildren,
  ChangeDetectionStrategy,
} from '@angular/core';
import { MatStepper } from '@angular/material/stepper';
import { DraftRestoreError, firstDraftValue } from 'app/shared/application-drafts/application-draft-forms';
import { ApplicationDraftScope } from 'app/shared/application-drafts/application-drafts.service';
import { requireCurrentProduct, restoreApplicationForm } from 'app/shared/application-drafts/application-draft-forms';
import { ActivatedRoute, Router } from '@angular/router';

/** Custom Services */
import { LoansService } from '../loans.service';
import { SettingsService } from 'app/settings/settings.service';
import { ClientsService } from 'app/clients/clients.service';

/** Step Components */
import { LoansAccountDetailsStepComponent } from '../loans-account-stepper/loans-account-details-step/loans-account-details-step.component';
import { LoansAccountTermsStepComponent } from '../loans-account-stepper/loans-account-terms-step/loans-account-terms-step.component';
import { LoansAccountChargesStepComponent } from '../loans-account-stepper/loans-account-charges-step/loans-account-charges-step.component';
import { LoansAccountDatatableStepComponent } from '../loans-account-stepper/loans-account-datatable-step/loans-account-datatable-step.component';

/**
 * Create loans account
 */
@Component({
  selector: 'mifosx-create-loans-account',
  templateUrl: './create-loans-account.component.html',
  styleUrls: ['./create-loans-account.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateLoansAccountComponent implements OnInit {
  @ViewChild(ApplicationDraftsComponent) draftPanel: ApplicationDraftsComponent;
  isSubmitted = false;
  isSubmitting = false;

  @ViewChild('loansAccountStepper') draftStepper: MatStepper;

  /** Imports all the step component */
  @ViewChild(LoansAccountDetailsStepComponent, { static: true })
  loansAccountDetailsStep: LoansAccountDetailsStepComponent;
  @ViewChild(LoansAccountTermsStepComponent, { static: true }) loansAccountTermsStep: LoansAccountTermsStepComponent;
  @ViewChild(LoansAccountChargesStepComponent, { static: true })
  loansAccountChargesStep: LoansAccountChargesStepComponent;
  /** Get handle on dtloan tags in the template */
  @ViewChildren('dtloan') loanDatatables: QueryList<LoansAccountDatatableStepComponent>;

  /** Loans Account Template */
  loansAccountTemplate: any;
  /** Loans Account Product Template */
  loansAccountProductTemplate: any | null = null;
  /** Collateral Options */
  collateralOptions: any;
  /** Multi Disburse Loan */
  multiDisburseLoan: any;
  /** Principal Amount */
  principal: any;
  datatables: any = [];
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
      datatables: this.loanDatatables.reduce((values: any, table: LoansAccountDatatableStepComponent) => {
        values[table.datatableData.registeredTableName] = table.datatableForm.getRawValue();
        return values;
      }, {}),
    },
  })
  restoreDraft = async (saved: any) => {
    const state = saved.state;
    requireCurrentProduct(this.loansAccountTemplate.productOptions, state.details.productId);
    const product: any = state.details.productId
      ? await firstDraftValue(
          this.loansService.getLoansAccountTemplateResource(
            this.draftScope.entityId,
            this.draftScope.context === 'group',
            state.details.productId,
          ),
        )
      : null;
    const collateral: any =
      this.draftScope.context === 'client'
        ? await firstDraftValue(this.clientService.getCollateralTemplate(this.draftScope.entityId))
        : [];
    if (
      Object.keys(state.datatables).some(
        (name) => !product?.datatables?.some((table: any) => table.registeredTableName === name),
      )
    ) {
      throw new DraftRestoreError(
        'Custom fields: the saved form is no longer available. Ask an administrator to restore its configuration before resuming this draft.',
      );
    }
    if (
      state.collateral.some(
        (item: any) => !collateral?.some((option: any) => option.collateralId === item.type?.collateralId),
      )
    ) {
      throw new DraftRestoreError(
        'Collateral: a saved item is no longer available for this customer. Review the customer\'s collateral before resuming this draft.',
      );
    }
    this.loansAccountDetailsForm.reset({}, { emitEvent: false });
    this.loansAccountTermsForm.reset({}, { emitEvent: false });
    this.loansAccountProductTemplate = product;
    this.currencyCode = product?.currency?.code;
    this.collateralOptions = collateral;
    this.multiDisburseLoan = product?.multiDisburseLoan;
    const details = this.loansAccountDetailsStep;
    details.loanOfficerOptions = product?.loanOfficerOptions || [];
    details.loanPurposeOptions = product?.loanPurposeOptions || [];
    details.fundOptions = product?.fundOptions || [];
    details.accountLinkingOptions = product?.accountLinkingOptions || [];
    details.loanProductSelected = !!product;
    this.datatables = product?.datatables || [];
    this.changeDetector.detectChanges();
    restoreApplicationForm(this.loansAccountDetailsForm, state.details, true);
    restoreApplicationForm(this.loansAccountTermsForm, state.terms);
    this.loansAccountChargesStep.chargesDataSource = state.charges;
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
    this.loanDatatables.forEach((table) =>
      restoreApplicationForm(table.datatableForm, state.datatables[table.datatableData.registeredTableName] || {}),
    );
    this.changeDetector.detectChanges();
    this.draftStepper.selectedIndex = Math.min(saved.step, this.draftStepper.steps.length - 1);
  }
  get draftScope(): ApplicationDraftScope {
    return {
      workflow: 'loan',
      context: this.loansAccountTemplate.clientId ? 'client' : 'group',
      entityId: Number(this.loansAccountTemplate.clientId || this.loansAccountTemplate.group?.id),
    };
  }

  /**
   * Sets loans account create form.
   * @param {route} ActivatedRoute Activated Route.
   * @param {router} Router Router.
   * @param {loansService} LoansService Loans Service
   * @param {SettingsService} settingsService Settings Service
   * @param {ClientsService} clientService Client Service
   */
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private loansService: LoansService,
    private settingsService: SettingsService,
    private clientService: ClientsService,
    private changeDetector: ChangeDetectorRef,
  ) {
    this.route.data.subscribe((data: { loansAccountTemplate: any }) => {
      this.loansAccountTemplate = data.loansAccountTemplate;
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
    return {
      ...this.loansAccountDetailsStep.loansAccountDetails,
      ...this.loansAccountTermsStep.loansAccountTerms,
      ...this.loansAccountChargesStep.loansAccountCharges,
      ...this.loansAccountTermsStep.loanCollateral,
      ...this.loansAccountTermsStep.disbursementData,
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

  ngOnInit() {}

  /**
   * Sets loans account product template and collateral template
   * @param {any} $event API response
   */
  setTemplate($event: any) {
    this.loansAccountProductTemplate = $event;
    this.currencyCode = this.loansAccountProductTemplate.currency.code;
    const clientId = this.loansAccountTemplate.clientId;
    this.clientService.getCollateralTemplate(clientId).subscribe((response: any) => {
      this.collateralOptions = response;
    });
    const entityId = this.loansAccountTemplate.clientId
      ? this.loansAccountTemplate.clientId
      : this.loansAccountTemplate.group.id;
    const isGroup = this.loansAccountTemplate.clientId ? false : true;
    const productId = this.loansAccountProductTemplate.loanProductId;
    this.loansService.getLoansAccountTemplateResource(entityId, isGroup, productId).subscribe((response: any) => {
      this.multiDisburseLoan = response.multiDisburseLoan;
    });
    this.setDatatables();
  }

  setDatatables(): void {
    this.datatables = [];

    if (this.loansAccountProductTemplate.datatables) {
      this.loansAccountProductTemplate.datatables.forEach((datatable: any) => {
        this.datatables.push(datatable);
      });
    }
  }

  /**
   * Submits Data to create loan account
   */
  submit() {
    if (this.isSubmitting || this.isSubmitted || this.draftPanel?.busy || this.draftPanel?.candidate) {
      return;
    }
    const locale = this.settingsService.language.code;
    const dateFormat = this.settingsService.dateFormat;
    const payload = this.loansService.buildLoanRequestPayload(
      this.loansAccount,
      this.loansAccountTemplate,
      this.loansAccountProductTemplate.calendarOptions,
      locale,
      dateFormat,
    );

    if (this.loansAccountProductTemplate.datatables && this.loansAccountProductTemplate.datatables.length > 0) {
      const datatables: any[] = [];
      this.loanDatatables.forEach((loanDatatable: LoansAccountDatatableStepComponent) => {
        datatables.push(loanDatatable.payload);
      });
      payload['datatables'] = datatables;
    }

    this.isSubmitting = true;
    this.loansService
      .createLoansAccount(payload)
      .pipe(
        finalize(() => {
          this.isSubmitting = false;
        }),
      )
      .subscribe((response: any) => {
        this.finishDraftSubmission(response, () =>
          this.router.navigate(['../', response.resourceId, 'general'], { relativeTo: this.route }),
        );
      });
  }
}

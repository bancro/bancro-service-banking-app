import { ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { MatStepper } from '@angular/material/stepper';
import { ApplicationDraftsComponent } from 'app/shared/application-drafts/application-drafts.component';
import { ApplicationDraftScope } from 'app/shared/application-drafts/application-drafts.service';
import { firstDraftValue } from 'app/shared/application-drafts/application-draft-forms';
import { captureProductDraft, restoreProductDraft } from 'app/shared/application-drafts/product-draft-forms';
import { BreakpointObserver } from '@angular/cdk/layout';
import { map } from 'rxjs/operators';
import { submitProduct } from 'app/products/product-save';
/** Angular Imports */
import { inject, Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

/** Custom Components */
import { RecurringDepositProductDetailsStepComponent } from '../recurring-deposit-product-stepper/recurring-deposit-product-details-step/recurring-deposit-product-details-step.component';
import { RecurringDepositProductCurrencyStepComponent } from '../recurring-deposit-product-stepper/recurring-deposit-product-currency-step/recurring-deposit-product-currency-step.component';
import { RecurringDepositProductTermsStepComponent } from '../recurring-deposit-product-stepper/recurring-deposit-product-terms-step/recurring-deposit-product-terms-step.component';
import { RecurringDepositProductSettingsStepComponent } from '../recurring-deposit-product-stepper/recurring-deposit-product-settings-step/recurring-deposit-product-settings-step.component';
import { RecurringDepositProductInterestRateChartStepComponent } from '../recurring-deposit-product-stepper/recurring-deposit-product-interest-rate-chart-step/recurring-deposit-product-interest-rate-chart-step.component';
import { RecurringDepositProductChargesStepComponent } from '../recurring-deposit-product-stepper/recurring-deposit-product-charges-step/recurring-deposit-product-charges-step.component';
import { RecurringDepositProductAccountingStepComponent } from '../recurring-deposit-product-stepper/recurring-deposit-product-accounting-step/recurring-deposit-product-accounting-step.component';

/** Custom Services */
import { ProductsService } from 'app/products/products.service';
import { SettingsService } from 'app/settings/settings.service';

@Component({
  selector: 'mifosx-edit-recurring-deposit-product',
  templateUrl: './edit-recurring-deposit-product.component.html',
  styleUrls: ['./edit-recurring-deposit-product.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditRecurringDepositProductComponent implements OnInit {
  @ViewChild(ApplicationDraftsComponent) draftPanel: ApplicationDraftsComponent;
  @ViewChild(MatStepper) draftStepper: MatStepper;
  private readonly draftChangeDetector = inject(ChangeDetectorRef);

  readonly orientation$ = inject(BreakpointObserver)
    .observe('(max-width: 767px)')
    .pipe(map((state) => (state.matches ? ('vertical' as const) : ('horizontal' as const))));
  saving = false;
  saveError = '';

  @ViewChild(RecurringDepositProductDetailsStepComponent, { static: true })
  recurringDepositProductDetailsStep: RecurringDepositProductDetailsStepComponent;
  @ViewChild(RecurringDepositProductCurrencyStepComponent, { static: true })
  recurringDepositProductCurrencyStep: RecurringDepositProductCurrencyStepComponent;
  @ViewChild(RecurringDepositProductTermsStepComponent, { static: true })
  recurringDepositProductTermsStep: RecurringDepositProductTermsStepComponent;
  @ViewChild(RecurringDepositProductSettingsStepComponent, { static: true })
  recurringDepositProductSettingsStep: RecurringDepositProductSettingsStepComponent;
  @ViewChild(RecurringDepositProductInterestRateChartStepComponent, { static: true })
  recurringDepositProductInterestRateChartStep: RecurringDepositProductInterestRateChartStepComponent;
  @ViewChild(RecurringDepositProductChargesStepComponent, { static: true })
  recurringDepositProductChargesStep: RecurringDepositProductChargesStepComponent;
  @ViewChild(RecurringDepositProductAccountingStepComponent, { static: true })
  recurringDepositProductAccountingStep: RecurringDepositProductAccountingStepComponent;

  recurringDepositProductsTemplate: any;
  accountingRuleData = ['None', 'Cash'];
  captureDraft = () => captureProductDraft(this.productDraftSteps(), this, this.draftStepper.selectedIndex);
  restoreDraft = async (saved: any) => {
    // Recheck current API access and product existence before touching the form.
    await firstDraftValue(this.productsService.getRecurringDepositProductAndTemplate(String(this.draftScope.entityId)));
    restoreProductDraft(this.productDraftSteps(), this, saved.state);
    this.draftChangeDetector.detectChanges();
    this.draftStepper.linear = false;
    this.draftStepper.selectedIndex = Math.min(saved.step, this.draftStepper.steps.length - 1);
    this.draftStepper.linear = true;
  }
  get draftScope(): ApplicationDraftScope {
    return {
      workflow: 'recurring-deposit',
      context: 'product',
      entityId: Number(this.recurringDepositProductsTemplate.id),
    };
  }
  private productDraftSteps() {
    return [
      this.recurringDepositProductDetailsStep,
      this.recurringDepositProductCurrencyStep,
      this.recurringDepositProductTermsStep,
      this.recurringDepositProductSettingsStep,
      this.recurringDepositProductInterestRateChartStep,
      this.recurringDepositProductChargesStep,
      this.recurringDepositProductAccountingStep,
    ];
  }

  /**
   * @param {ActivatedRoute} route Activated Route.
   * @param {ProductsService} productsService Products Service.
   * @param {Router} router Router for navigation.
   * @param {SettingsService} settingsService Settings Service.
   */

  constructor(
    private route: ActivatedRoute,
    private productsService: ProductsService,
    private router: Router,
    private settingsService: SettingsService,
  ) {
    this.route.data.subscribe((data: { recurringDepositProductAndTemplate: any }) => {
      this.recurringDepositProductsTemplate = data.recurringDepositProductAndTemplate;
    });
  }

  ngOnInit() {}

  get recurringDepositProductDetailsForm() {
    return this.recurringDepositProductDetailsStep.recurringDepositProductDetailsForm;
  }

  get recurringDepositProductCurrencyForm() {
    return this.recurringDepositProductCurrencyStep.recurringDepositProductCurrencyForm;
  }

  get recurringDepositProductTermsForm() {
    return this.recurringDepositProductTermsStep.recurringDepositProductTermsForm;
  }

  get recurringDepositProductSettingsForm() {
    return this.recurringDepositProductSettingsStep.recurringDepositProductSettingsForm;
  }

  get recurringDepositProductInterestRateChartForm() {
    return this.recurringDepositProductInterestRateChartStep.recurringDepositProductInterestRateChartForm;
  }

  get recurringDepositProductAccountingForm() {
    return this.recurringDepositProductAccountingStep.recurringDepositProductAccountingForm;
  }

  get recurringDepositProductFormValidAndNotPrinstine() {
    return (
      this.recurringDepositProductDetailsForm.valid &&
      this.recurringDepositProductCurrencyForm.valid &&
      this.recurringDepositProductTermsForm.valid &&
      this.recurringDepositProductSettingsForm.valid &&
      this.recurringDepositProductInterestRateChartForm.valid &&
      this.recurringDepositProductAccountingForm.valid &&
      (!this.recurringDepositProductDetailsForm.pristine ||
        !this.recurringDepositProductCurrencyForm.pristine ||
        !this.recurringDepositProductTermsForm.pristine ||
        !this.recurringDepositProductSettingsForm.pristine ||
        !this.recurringDepositProductInterestRateChartForm.pristine ||
        !this.recurringDepositProductAccountingForm.pristine ||
        !this.recurringDepositProductChargesStep.pristine)
    );
  }

  get recurringDepositProduct() {
    return {
      ...this.recurringDepositProductDetailsStep.recurringDepositProductDetails,
      ...this.recurringDepositProductCurrencyStep.recurringDepositProductCurrency,
      ...this.recurringDepositProductTermsStep.recurringDepositProductTerms,
      ...this.recurringDepositProductSettingsStep.recurringDepositProductSettings,
      ...this.recurringDepositProductInterestRateChartStep.recurringDepositProductInterestRateChart,
      ...this.recurringDepositProductChargesStep.recurringDepositProductCharges,
      ...this.recurringDepositProductAccountingStep.recurringDepositProductAccounting,
    };
  }

  submit() {
    submitProduct(
      this,
      this.recurringDepositProductFormValidAndNotPrinstine,
      () => {
        const recurringDepositProduct = {
          ...this.recurringDepositProduct,
          charges: this.recurringDepositProduct.charges.map((charge: any) => ({ id: charge.id })),
          locale: this.settingsService.language.code, // locale required for depositAmount
        };
        if (!recurringDepositProduct.description) {
          recurringDepositProduct.description = '';
        }
        delete recurringDepositProduct.advancedAccountingRules;

        return this.productsService.updateRecurringDepositProduct(
          this.recurringDepositProductsTemplate.id,
          recurringDepositProduct,
        );
      },
      (response: any) => {
        this.router.navigate(['../'], { relativeTo: this.route });
      },
    );
  }
}

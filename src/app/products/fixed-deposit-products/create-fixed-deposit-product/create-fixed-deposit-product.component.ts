import { ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { MatStepper } from '@angular/material/stepper';
import { ApplicationDraftsComponent } from 'app/shared/application-drafts/application-drafts.component';
import { ApplicationDraftScope } from 'app/shared/application-drafts/application-drafts.service';
import { firstDraftValue } from 'app/shared/application-drafts/application-draft-forms';
import { captureProductDraft, restoreProductDraft } from 'app/shared/application-drafts/product-draft-forms';
import { submitProduct } from 'app/products/product-save';
import { BreakpointObserver } from '@angular/cdk/layout';
import { map } from 'rxjs/operators';
/** Angular Imports */
import { inject, Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

/** Custom Components */
import { FixedDepositProductDetailsStepComponent } from '../fixed-deposit-product-stepper/fixed-deposit-product-details-step/fixed-deposit-product-details-step.component';
import { FixedDepositProductCurrencyStepComponent } from '../fixed-deposit-product-stepper/fixed-deposit-product-currency-step/fixed-deposit-product-currency-step.component';
import { FixedDepositProductTermsStepComponent } from '../fixed-deposit-product-stepper/fixed-deposit-product-terms-step/fixed-deposit-product-terms-step.component';
import { FixedDepositProductSettingsStepComponent } from '../fixed-deposit-product-stepper/fixed-deposit-product-settings-step/fixed-deposit-product-settings-step.component';
import { FixedDepositProductInterestRateChartStepComponent } from '../fixed-deposit-product-stepper/fixed-deposit-product-interest-rate-chart-step/fixed-deposit-product-interest-rate-chart-step.component';
import { FixedDepositProductChargesStepComponent } from '../fixed-deposit-product-stepper/fixed-deposit-product-charges-step/fixed-deposit-product-charges-step.component';
import { FixedDepositProductAccountingStepComponent } from '../fixed-deposit-product-stepper/fixed-deposit-product-accounting-step/fixed-deposit-product-accounting-step.component';

/** Custom Services */
import { ProductsService } from 'app/products/products.service';
import { SettingsService } from 'app/settings/settings.service';

@Component({
  selector: 'mifosx-create-fixed-deposit-product',
  templateUrl: './create-fixed-deposit-product.component.html',
  styleUrls: ['./create-fixed-deposit-product.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateFixedDepositProductComponent implements OnInit {
  @ViewChild(ApplicationDraftsComponent) draftPanel: ApplicationDraftsComponent;
  @ViewChild(MatStepper) draftStepper: MatStepper;
  private readonly draftChangeDetector = inject(ChangeDetectorRef);

  readonly orientation$ = inject(BreakpointObserver)
    .observe('(max-width: 767px)')
    .pipe(map((state) => (state.matches ? ('vertical' as const) : ('horizontal' as const))));
  saving = false;
  saveError = '';

  @ViewChild(FixedDepositProductDetailsStepComponent, { static: true })
  fixedDepositProductDetailsStep: FixedDepositProductDetailsStepComponent;
  @ViewChild(FixedDepositProductCurrencyStepComponent, { static: true })
  fixedDepositProductCurrencyStep: FixedDepositProductCurrencyStepComponent;
  @ViewChild(FixedDepositProductTermsStepComponent, { static: true })
  fixedDepositProductTermsStep: FixedDepositProductTermsStepComponent;
  @ViewChild(FixedDepositProductSettingsStepComponent, { static: true })
  fixedDepositProductSettingsStep: FixedDepositProductSettingsStepComponent;
  @ViewChild(FixedDepositProductInterestRateChartStepComponent, { static: true })
  fixedDepositProductInterestRateChartStep: FixedDepositProductInterestRateChartStepComponent;
  @ViewChild(FixedDepositProductChargesStepComponent, { static: true })
  fixedDepositProductChargesStep: FixedDepositProductChargesStepComponent;
  @ViewChild(FixedDepositProductAccountingStepComponent, { static: true })
  fixedDepositProductAccountingStep: FixedDepositProductAccountingStepComponent;

  fixedDepositProductsTemplate: any;
  accountingRuleData = ['None', 'Cash'];
  captureDraft = () => captureProductDraft(this.productDraftSteps(), this, this.draftStepper.selectedIndex);
  restoreDraft = async (saved: any) => {
    // Recheck current API access and product existence before touching the form.
    await firstDraftValue(this.productsService.getFixedDepositProductsTemplate());
    restoreProductDraft(this.productDraftSteps(), this, saved.state);
    this.draftChangeDetector.detectChanges();
    this.draftStepper.linear = false;
    this.draftStepper.selectedIndex = Math.min(saved.step, this.draftStepper.steps.length - 1);
    this.draftStepper.linear = true;
  }
  get draftScope(): ApplicationDraftScope {
    return { workflow: 'fixed-deposit', context: 'product-new', entityId: 1 };
  }
  private productDraftSteps() {
    return [
      this.fixedDepositProductDetailsStep,
      this.fixedDepositProductCurrencyStep,
      this.fixedDepositProductTermsStep,
      this.fixedDepositProductSettingsStep,
      this.fixedDepositProductInterestRateChartStep,
      this.fixedDepositProductChargesStep,
      this.fixedDepositProductAccountingStep,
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
    this.route.data.subscribe((data: { fixedDepositProductsTemplate: any }) => {
      this.fixedDepositProductsTemplate = data.fixedDepositProductsTemplate;
    });
  }

  ngOnInit() {}

  get fixedDepositProductDetailsForm() {
    return this.fixedDepositProductDetailsStep.fixedDepositProductDetailsForm;
  }

  get fixedDepositProductCurrencyForm() {
    return this.fixedDepositProductCurrencyStep.fixedDepositProductCurrencyForm;
  }

  get fixedDepositProductTermsForm() {
    return this.fixedDepositProductTermsStep.fixedDepositProductTermsForm;
  }

  get fixedDepositProductSettingsForm() {
    return this.fixedDepositProductSettingsStep.fixedDepositProductSettingsForm;
  }

  get fixedDepositProductInterestRateChartForm() {
    return this.fixedDepositProductInterestRateChartStep.fixedDepositProductInterestRateChartForm;
  }

  get fixedDepositProductAccountingForm() {
    return this.fixedDepositProductAccountingStep.fixedDepositProductAccountingForm;
  }

  get fixedDepositProductFormValid() {
    return (
      this.fixedDepositProductDetailsForm.valid &&
      this.fixedDepositProductCurrencyForm.valid &&
      this.fixedDepositProductTermsForm.valid &&
      this.fixedDepositProductSettingsForm.valid &&
      this.fixedDepositProductInterestRateChartForm.valid &&
      this.fixedDepositProductAccountingForm.valid
    );
  }

  get fixedDepositProduct() {
    return {
      ...this.fixedDepositProductDetailsStep.fixedDepositProductDetails,
      ...this.fixedDepositProductCurrencyStep.fixedDepositProductCurrency,
      ...this.fixedDepositProductTermsStep.fixedDepositProductTerms,
      ...this.fixedDepositProductSettingsStep.fixedDepositProductSettings,
      ...this.fixedDepositProductInterestRateChartStep.fixedDepositProductInterestRateChart,
      ...this.fixedDepositProductChargesStep.fixedDepositProductCharges,
      ...this.fixedDepositProductAccountingStep.fixedDepositProductAccounting,
    };
  }

  submit() {
    submitProduct(
      this,
      this.fixedDepositProductFormValid,
      () => {
        const fixedDepositProduct = {
          ...this.fixedDepositProduct,
          charges: this.fixedDepositProduct.charges.map((charge: any) => ({ id: charge.id })),
          locale: this.settingsService.language.code, // locale required for depositAmount
        };
        delete fixedDepositProduct.advancedAccountingRules;

        return this.productsService.createFixedDepositProduct(fixedDepositProduct);
      },
      (response: any) => {
        this.router.navigate(['../', response.resourceId], { relativeTo: this.route });
      },
    );
  }
}

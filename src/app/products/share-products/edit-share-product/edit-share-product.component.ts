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
import { ShareProductDetailsStepComponent } from '../share-product-stepper/share-product-details-step/share-product-details-step.component';
import { ShareProductCurrencyStepComponent } from '../share-product-stepper/share-product-currency-step/share-product-currency-step.component';
import { ShareProductTermsStepComponent } from '../share-product-stepper/share-product-terms-step/share-product-terms-step.component';
import { ShareProductSettingsStepComponent } from '../share-product-stepper/share-product-settings-step/share-product-settings-step.component';
import { ShareProductMarketPriceStepComponent } from '../share-product-stepper/share-product-market-price-step/share-product-market-price-step.component';
import { ShareProductChargesStepComponent } from '../share-product-stepper/share-product-charges-step/share-product-charges-step.component';
import { ShareProductAccountingStepComponent } from '../share-product-stepper/share-product-accounting-step/share-product-accounting-step.component';

/** Custom Services */
import { ProductsService } from 'app/products/products.service';
import { SettingsService } from 'app/settings/settings.service';

@Component({
  selector: 'mifosx-edit-share-product',
  templateUrl: './edit-share-product.component.html',
  styleUrls: ['./edit-share-product.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditShareProductComponent implements OnInit {
  @ViewChild(ApplicationDraftsComponent) draftPanel: ApplicationDraftsComponent;
  @ViewChild(MatStepper) draftStepper: MatStepper;
  private readonly draftChangeDetector = inject(ChangeDetectorRef);

  readonly orientation$ = inject(BreakpointObserver)
    .observe('(max-width: 767px)')
    .pipe(map((state) => (state.matches ? ('vertical' as const) : ('horizontal' as const))));
  saving = false;
  saveError = '';

  @ViewChild(ShareProductDetailsStepComponent, { static: true })
  shareProductDetailsStep: ShareProductDetailsStepComponent;
  @ViewChild(ShareProductCurrencyStepComponent, { static: true })
  shareProductCurrencyStep: ShareProductCurrencyStepComponent;
  @ViewChild(ShareProductTermsStepComponent, { static: true }) shareProductTermsStep: ShareProductTermsStepComponent;
  @ViewChild(ShareProductSettingsStepComponent, { static: true })
  shareProductSettingsStep: ShareProductSettingsStepComponent;
  @ViewChild(ShareProductMarketPriceStepComponent, { static: true })
  shareProductMarketPriceStep: ShareProductMarketPriceStepComponent;
  @ViewChild(ShareProductChargesStepComponent, { static: true })
  shareProductChargesStep: ShareProductChargesStepComponent;
  @ViewChild(ShareProductAccountingStepComponent, { static: true })
  shareProductAccountingStep: ShareProductAccountingStepComponent;

  shareProductAndTemplate: any;
  accountingRuleData = ['None', 'Cash'];
  captureDraft = () => captureProductDraft(this.productDraftSteps(), this, this.draftStepper.selectedIndex);
  restoreDraft = async (saved: any) => {
    // Recheck current API access and product existence before touching the form.
    await firstDraftValue(this.productsService.getShareProduct(String(this.draftScope.entityId), true));
    restoreProductDraft(this.productDraftSteps(), this, saved.state);
    this.draftChangeDetector.detectChanges();
    this.draftStepper.linear = false;
    this.draftStepper.selectedIndex = Math.min(saved.step, this.draftStepper.steps.length - 1);
    this.draftStepper.linear = true;
  }
  get draftScope(): ApplicationDraftScope {
    return { workflow: 'shares', context: 'product', entityId: Number(this.shareProductAndTemplate.id) };
  }
  private productDraftSteps() {
    return [
      this.shareProductDetailsStep,
      this.shareProductCurrencyStep,
      this.shareProductTermsStep,
      this.shareProductSettingsStep,
      this.shareProductMarketPriceStep,
      this.shareProductChargesStep,
      this.shareProductAccountingStep,
    ];
  }

  /**
   * @param {ActivatedRoute} route Activated Route.
   * @param {ProductsService} productsService Products Service.
   * @param {Router} router Router.
   * @param {SettingsService} settingsService Settings Service.
   */

  constructor(
    private route: ActivatedRoute,
    private productsService: ProductsService,
    private router: Router,
    private settingsService: SettingsService,
  ) {
    this.route.data.subscribe((data: { shareProductAndTemplate: any }) => {
      this.shareProductAndTemplate = data.shareProductAndTemplate;
    });
  }

  ngOnInit() {}

  get shareProductDetailsForm() {
    return this.shareProductDetailsStep.shareProductDetailsForm;
  }

  get shareProductCurrencyForm() {
    return this.shareProductCurrencyStep.shareProductCurrencyForm;
  }

  get shareProductTermsForm() {
    return this.shareProductTermsStep.shareProductTermsForm;
  }

  get shareProductSettingsForm() {
    return this.shareProductSettingsStep.shareProductSettingsForm;
  }

  get shareProductMarketPriceForm() {
    return this.shareProductMarketPriceStep.shareProductMarketPriceForm;
  }

  get shareProductAccountingForm() {
    return this.shareProductAccountingStep.shareProductAccountingForm;
  }

  get shareProductFormValidAndNotPristine() {
    return (
      this.shareProductDetailsForm.valid &&
      this.shareProductCurrencyForm.valid &&
      this.shareProductTermsForm.valid &&
      this.shareProductSettingsForm.valid &&
      this.shareProductMarketPriceForm.valid &&
      this.shareProductAccountingForm.valid &&
      (!this.shareProductDetailsForm.pristine ||
        !this.shareProductCurrencyForm.pristine ||
        !this.shareProductTermsForm.pristine ||
        !this.shareProductSettingsForm.pristine ||
        !this.shareProductMarketPriceForm.pristine ||
        !this.shareProductChargesStep.pristine ||
        !this.shareProductAccountingForm.pristine)
    );
  }

  get shareProduct() {
    return {
      ...this.shareProductDetailsStep.shareProductDetails,
      ...this.shareProductCurrencyStep.shareProductCurrency,
      ...this.shareProductTermsStep.shareProductTerms,
      ...this.shareProductSettingsStep.shareProductSettings,
      ...this.shareProductMarketPriceStep.shareProductMarketPrice,
      ...this.shareProductChargesStep.shareProductCharges,
      ...this.shareProductAccountingStep.shareProductAccounting,
    };
  }

  submit() {
    submitProduct(
      this,
      this.shareProductFormValidAndNotPristine,
      () => {
        const shareProduct = {
          ...this.shareProduct,
          chargesSelected: this.shareProduct.chargesSelected.map((charge: any) => ({ id: charge.id })),
          locale: this.settingsService.language.code, // locale required for digitsAfterDecimal
        };

        return this.productsService.updateShareProduct(this.shareProductAndTemplate.id, shareProduct);
      },
      (response: any) => {
        this.router.navigate(['../../', response.resourceId], { relativeTo: this.route });
      },
    );
  }
}

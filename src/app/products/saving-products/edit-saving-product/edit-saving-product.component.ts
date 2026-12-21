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
import { SavingProductDetailsStepComponent } from '../saving-product-stepper/saving-product-details-step/saving-product-details-step.component';
import { SavingProductCurrencyStepComponent } from '../saving-product-stepper/saving-product-currency-step/saving-product-currency-step.component';
import { SavingProductTermsStepComponent } from '../saving-product-stepper/saving-product-terms-step/saving-product-terms-step.component';
import { SavingProductSettingsStepComponent } from '../saving-product-stepper/saving-product-settings-step/saving-product-settings-step.component';
import { SavingProductChargesStepComponent } from '../saving-product-stepper/saving-product-charges-step/saving-product-charges-step.component';
import { SavingProductAccountingStepComponent } from '../saving-product-stepper/saving-product-accounting-step/saving-product-accounting-step.component';

/** Custom Services */
import { ProductsService } from 'app/products/products.service';
import { SettingsService } from 'app/settings/settings.service';

@Component({
  selector: 'mifosx-edit-saving-product',
  templateUrl: './edit-saving-product.component.html',
  styleUrls: ['./edit-saving-product.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditSavingProductComponent implements OnInit {
  @ViewChild(ApplicationDraftsComponent) draftPanel: ApplicationDraftsComponent;
  @ViewChild(MatStepper) draftStepper: MatStepper;
  private readonly draftChangeDetector = inject(ChangeDetectorRef);

  readonly orientation$ = inject(BreakpointObserver)
    .observe('(max-width: 767px)')
    .pipe(map((state) => (state.matches ? ('vertical' as const) : ('horizontal' as const))));
  saving = false;
  saveError = '';

  @ViewChild(SavingProductDetailsStepComponent, { static: true })
  savingProductDetailsStep: SavingProductDetailsStepComponent;
  @ViewChild(SavingProductCurrencyStepComponent, { static: true })
  savingProductCurrencyStep: SavingProductCurrencyStepComponent;
  @ViewChild(SavingProductTermsStepComponent, { static: true }) savingProductTermsStep: SavingProductTermsStepComponent;
  @ViewChild(SavingProductSettingsStepComponent, { static: true })
  savingProductSettingsStep: SavingProductSettingsStepComponent;
  @ViewChild(SavingProductChargesStepComponent, { static: true })
  savingProductChargesStep: SavingProductChargesStepComponent;
  @ViewChild(SavingProductAccountingStepComponent, { static: true })
  savingProductAccountingStep: SavingProductAccountingStepComponent;

  savingProductAndTemplate: any;
  accountingRuleData = ['None', 'Cash'];
  captureDraft = () => captureProductDraft(this.productDraftSteps(), this, this.draftStepper.selectedIndex);
  restoreDraft = async (saved: any) => {
    // Recheck current API access and product existence before touching the form.
    await firstDraftValue(this.productsService.getSavingProduct(String(this.draftScope.entityId), true));
    restoreProductDraft(this.productDraftSteps(), this, saved.state);
    this.draftChangeDetector.detectChanges();
    this.draftStepper.linear = false;
    this.draftStepper.selectedIndex = Math.min(saved.step, this.draftStepper.steps.length - 1);
    this.draftStepper.linear = true;
  }
  get draftScope(): ApplicationDraftScope {
    return { workflow: 'savings', context: 'product', entityId: Number(this.savingProductAndTemplate.id) };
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
    this.route.data.subscribe((data: { savingProductAndTemplate: any }) => {
      this.savingProductAndTemplate = data.savingProductAndTemplate;
    });
  }

  get savingProductDetailsForm() {
    return this.savingProductDetailsStep.savingProductDetailsForm;
  }

  get savingProductCurrencyForm() {
    return this.savingProductCurrencyStep.savingProductCurrencyForm;
  }

  get savingProductTermsForm() {
    return this.savingProductTermsStep.savingProductTermsForm;
  }

  get savingProductSettingsForm() {
    return this.savingProductSettingsStep.savingProductSettingsForm;
  }

  get savingProductAccountingForm() {
    return this.savingProductAccountingStep.savingProductAccountingForm;
  }

  get savingProductFormValidAndNotPristine() {
    return (
      this.savingProductDetailsForm.valid &&
      this.savingProductCurrencyForm.valid &&
      this.savingProductTermsForm.valid &&
      this.savingProductSettingsForm.valid &&
      this.savingProductAccountingForm.valid &&
      (!this.savingProductDetailsForm.pristine ||
        !this.savingProductCurrencyForm.pristine ||
        !this.savingProductTermsForm.pristine ||
        !this.savingProductSettingsForm.pristine ||
        !this.savingProductChargesStep.pristine ||
        !this.savingProductAccountingForm.pristine)
    );
  }

  get savingProduct() {
    return {
      ...this.savingProductDetailsStep.savingProductDetails,
      ...this.savingProductCurrencyStep.savingProductCurrency,
      ...this.savingProductTermsStep.savingProductTerms,
      ...this.savingProductSettingsStep.savingProductSettings,
      ...this.savingProductChargesStep.savingProductCharges,
      ...this.savingProductAccountingStep.savingProductAccounting,
    };
  }
  private productDraftSteps() {
    return [
      this.savingProductDetailsStep,
      this.savingProductCurrencyStep,
      this.savingProductTermsStep,
      this.savingProductSettingsStep,
      this.savingProductChargesStep,
      this.savingProductAccountingStep,
    ];
  }

  ngOnInit() {}

  submit() {
    submitProduct(
      this,
      this.savingProductFormValidAndNotPristine,
      () => {
        const savingProduct = {
          ...this.savingProduct,
          charges: this.savingProduct.charges.map((charge: any) => ({ id: charge.id })),
          locale: this.settingsService.language.code, // locale required for nominalAnnualInterestRate
        };
        delete savingProduct.advancedAccountingRules;

        return this.productsService.updateSavingProduct(this.savingProductAndTemplate.id, savingProduct);
      },
      (response: any) => {
        this.router.navigate(['../../', response.resourceId], { relativeTo: this.route });
      },
    );
  }
}

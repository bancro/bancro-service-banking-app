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
import { LoanProductDetailsStepComponent } from '../loan-product-stepper/loan-product-details-step/loan-product-details-step.component';
import { LoanProductCurrencyStepComponent } from '../loan-product-stepper/loan-product-currency-step/loan-product-currency-step.component';
import { LoanProductTermsStepComponent } from '../loan-product-stepper/loan-product-terms-step/loan-product-terms-step.component';
import { LoanProductSettingsStepComponent } from '../loan-product-stepper/loan-product-settings-step/loan-product-settings-step.component';
import { LoanProductChargesStepComponent } from '../loan-product-stepper/loan-product-charges-step/loan-product-charges-step.component';
import { LoanProductAccountingStepComponent } from '../loan-product-stepper/loan-product-accounting-step/loan-product-accounting-step.component';

/** Custom Services */
import { ProductsService } from 'app/products/products.service';
import { LoanProducts } from '../loan-products';
import {
  AdvancedPaymentAllocation,
  AdvancedPaymentStrategy,
  PaymentAllocation,
} from '../loan-product-stepper/loan-product-payment-strategy-step/payment-allocation-model';

@Component({
  selector: 'mifosx-create-loan-product',
  templateUrl: './create-loan-product.component.html',
  styleUrls: ['./create-loan-product.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateLoanProductComponent implements OnInit {
  @ViewChild(ApplicationDraftsComponent) draftPanel: ApplicationDraftsComponent;
  @ViewChild(MatStepper) draftStepper: MatStepper;
  private readonly draftChangeDetector = inject(ChangeDetectorRef);

  readonly orientation$ = inject(BreakpointObserver)
    .observe('(max-width: 767px)')
    .pipe(map((state) => (state.matches ? ('vertical' as const) : ('horizontal' as const))));
  saving = false;
  saveError = '';

  @ViewChild(LoanProductDetailsStepComponent, { static: true }) loanProductDetailsStep: LoanProductDetailsStepComponent;
  @ViewChild(LoanProductCurrencyStepComponent, { static: true })
  loanProductCurrencyStep: LoanProductCurrencyStepComponent;
  @ViewChild(LoanProductTermsStepComponent, { static: true }) loanProductTermsStep: LoanProductTermsStepComponent;
  @ViewChild(LoanProductSettingsStepComponent, { static: true })
  loanProductSettingsStep: LoanProductSettingsStepComponent;
  @ViewChild(LoanProductChargesStepComponent, { static: true }) loanProductChargesStep: LoanProductChargesStepComponent;
  @ViewChild(LoanProductAccountingStepComponent, { static: true })
  loanProductAccountingStep: LoanProductAccountingStepComponent;

  loanProductsTemplate: any;
  accountingRuleData = ['None', 'Cash', 'Accrual (periodic)', 'Accrual (upfront)'];
  itemsByDefault: any[] = [];

  isAdvancedPaymentStrategy = false;
  paymentAllocation: PaymentAllocation[] = [];
  advancedPaymentAllocations: AdvancedPaymentAllocation[] = [];
  captureDraft = () => captureProductDraft(this.productDraftSteps(), this, this.draftStepper.selectedIndex);
  restoreDraft = async (saved: any) => {
    // Recheck current API access and product existence before touching the form.
    await firstDraftValue(this.productsService.getLoanProductsTemplate());
    restoreProductDraft(this.productDraftSteps(), this, saved.state);
    this.draftChangeDetector.detectChanges();
    this.draftStepper.linear = false;
    this.draftStepper.selectedIndex = Math.min(saved.step, this.draftStepper.steps.length - 1);
    this.draftStepper.linear = true;
  }
  get draftScope(): ApplicationDraftScope {
    return { workflow: 'loan', context: 'product-new', entityId: 1 };
  }

  /**
   * @param {ActivatedRoute} route Activated Route.
   * @param {ProductsService} productsService Product Service.
   * @param {LoanProducts} loanProducts LoanProducts
   * @param {Router} router Router for navigation.
   */
  constructor(
    private route: ActivatedRoute,
    private productsService: ProductsService,
    private loanProducts: LoanProducts,
    private router: Router,
    private advancedPaymentStrategy: AdvancedPaymentStrategy,
  ) {
    this.route.data.subscribe((data: { loanProductsTemplate: any; configurations: any }) => {
      this.loanProductsTemplate = data.loanProductsTemplate;
      const assetAccountData = this.loanProductsTemplate.accountingMappingOptions.assetAccountOptions || [];
      const liabilityAccountData = this.loanProductsTemplate.accountingMappingOptions.liabilityAccountOptions || [];
      this.loanProductsTemplate.accountingMappingOptions.assetAndLiabilityAccountOptions =
        assetAccountData.concat(liabilityAccountData);

      this.itemsByDefault = loanProducts.setItemsByDefault(data.configurations);
      this.loanProductsTemplate['itemsByDefault'] = this.itemsByDefault;
      this.loanProductsTemplate = loanProducts.updateLoanProductDefaults(this.loanProductsTemplate, false);
    });
  }

  get loanProductDetailsForm() {
    return this.loanProductDetailsStep.loanProductDetailsForm;
  }

  get loanProductCurrencyForm() {
    if (this.loanProductCurrencyStep != null) {
      return this.loanProductCurrencyStep.loanProductCurrencyForm;
    }
  }

  get loanProductTermsForm() {
    return this.loanProductTermsStep.loanProductTermsForm;
  }

  get loanProductSettingsForm() {
    return this.loanProductSettingsStep.loanProductSettingsForm;
  }

  get loanProductAccountingForm() {
    return this.loanProductAccountingStep.loanProductAccountingForm;
  }

  get loanProductFormValid() {
    return (
      this.loanProductDetailsForm.valid &&
      this.loanProductCurrencyForm.valid &&
      this.loanProductTermsForm.valid &&
      this.loanProductSettingsForm.valid &&
      this.loanProductAccountingForm.valid
    );
  }

  get loanProduct() {
    const loanProduct = {
      ...this.loanProductDetailsStep.loanProductDetails,
      ...this.loanProductCurrencyStep.loanProductCurrency,
      ...this.loanProductTermsStep.loanProductTerms,
      ...this.loanProductSettingsStep.loanProductSettings,
      ...this.loanProductChargesStep.loanProductCharges,
      ...this.loanProductAccountingStep.loanProductAccounting,
    };
    if (this.isAdvancedPaymentStrategy) {
      loanProduct['paymentAllocation'] = this.paymentAllocation;
    }
    return loanProduct;
  }
  private productDraftSteps() {
    return [
      this.loanProductDetailsStep,
      this.loanProductCurrencyStep,
      this.loanProductTermsStep,
      this.loanProductSettingsStep,
      this.loanProductChargesStep,
      this.loanProductAccountingStep,
    ];
  }

  ngOnInit() {
    this.buildAdvancedPaymentAllocation();
  }

  advancePaymentStrategy(value: string) {
    this.isAdvancedPaymentStrategy = value === 'advanced-payment-allocation-strategy';
  }

  buildAdvancedPaymentAllocation(): void {
    this.advancedPaymentAllocations = this.advancedPaymentStrategy.buildAdvancedPaymentAllocationList(
      this.loanProductsTemplate,
    );
    this.paymentAllocation = this.advancedPaymentStrategy.buildPaymentAllocations(this.advancedPaymentAllocations);
  }

  setPaymentAllocation(paymentAllocation: PaymentAllocation[]): void {
    this.paymentAllocation = paymentAllocation;
  }

  submit() {
    submitProduct(
      this,
      this.loanProductFormValid,
      () => {
        const loanProduct = this.loanProducts.buildPayload(this.loanProduct, this.itemsByDefault);

        return this.productsService.createLoanProduct(loanProduct);
      },
      (response: any) => {
        this.router.navigate(['../', response.resourceId], { relativeTo: this.route });
      },
    );
  }
}

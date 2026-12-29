import { nonBlank, twoDecimalAmount } from 'app/core/utils/business-form-validators';
/** Angular Imports */
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, FormControl, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';

/** Custom Services */
import { ProductsService } from '../../products.service';
import { SettingsService } from 'app/settings/settings.service';
import { Dates } from 'app/core/utils/dates';

/**
 * Create Collateral component.
 */
@Component({
  selector: 'mifosx-create-collateral',
  templateUrl: './create-collateral.component.html',
  styleUrls: ['./create-collateral.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateCollateralComponent implements OnInit {
  /** Collateral form */
  collateralForm: UntypedFormGroup;
  /** Charges Template data */
  collateralTemplateData: any;
  qualityOptions: string[] = [];
  unitOptions: string[] = [];

  /**
   * Retrieves the collateral template data
   * @param {FormBuilder} formBuilder Form Builder
   * @param {ProductsService} productsService Products Service.
   * @param {ActivatedRoute} route Activated Route.
   * @param {Router} router Router for navigation.
   * @param {SettingsService} settingsService Settings Service
   */
  constructor(
    private formBuilder: UntypedFormBuilder,
    private productsService: ProductsService,
    private route: ActivatedRoute,
    private router: Router,
    private settingsService: SettingsService,
  ) {
    this.route.data.subscribe((data: { collateralTemplate: any }) => {
      this.collateralTemplateData = data.collateralTemplate?.currencies || [];
      this.qualityOptions = data.collateralTemplate?.options?.qualityOptions || [];
      this.unitOptions = data.collateralTemplate?.options?.unitOptions || [];
    });
  }

  /**
   * Create and sets Collateral Form
   */
  ngOnInit(): void {
    this.createCollateralForm();
    for (const [field, options] of [
      ['quality', this.qualityOptions],
      ['unitType', this.unitOptions],
    ] as const) {
      const original: string | null = null;
      this.collateralForm
        .get(field)
        .addValidators((control) =>
          options.includes(control.value) || (original != null && control.value === original) ? null : { option: true },
        );
      this.collateralForm.get(field).updateValueAndValidity();
    }
  }

  /**
   * Create the Collateral Form
   */
  createCollateralForm() {
    this.collateralForm = this.formBuilder.group({
      name: ['', [nonBlank, Validators.maxLength(20)]],
      unitType: ['', [nonBlank, Validators.maxLength(10)]],
      basePrice: [
        '',
        [Validators.required, Validators.min(0.01), Validators.max(999999999999999.99), twoDecimalAmount],
      ],
      pctToBase: ['', [Validators.required, Validators.min(0), Validators.max(100), twoDecimalAmount]],
      currency: ['', Validators.required],
      quality: ['', [nonBlank, Validators.maxLength(40)]],
    });
  }

  /**
   * Submit a new collateral Product form
   */
  submit() {
    this.collateralForm.markAllAsTouched();
    if (this.collateralForm.invalid) {
      return;
    }
    const collateralFormData = this.collateralForm.value;
    const locale = this.settingsService.language.code;
    const data = {
      ...collateralFormData,
      locale,
    };
    this.productsService.createCollateral(data).subscribe((response: any) => {
      this.router.navigate(['../'], { relativeTo: this.route });
    });
  }
}

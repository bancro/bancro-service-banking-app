import { nonBlank, twoDecimalAmount } from 'app/core/utils/business-form-validators';
/** Angular Imports */
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

/** Custom Services */
import { ProductsService } from 'app/products/products.service';
import { SettingsService } from 'app/settings/settings.service';

@Component({
  selector: 'mifosx-edit-collateral',
  templateUrl: './edit-collateral.component.html',
  styleUrls: ['./edit-collateral.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditCollateralComponent implements OnInit {
  /** Colalteral Data */
  collateralData: any;
  /** Collateral Template */
  collateralTemplateData: any;
  qualityOptions: string[] = [];
  unitOptions: string[] = [];
  /** Collateral Form */
  collateralForm: UntypedFormGroup;

  /**
   * Retrieves the Collateral Data from `resolve`
   * @param {ProductsService} productsService Products Service.
   * @param {FormBuilder} formBuilder Form Builder.
   * @param {ActivatedRoute} route Activated Route.
   * @param {Router} router Router for navigation.
   * @param {SettingsService} settingsService Settings Service.
   */
  constructor(
    private productsService: ProductsService,
    private formBuilder: UntypedFormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private settingsService: SettingsService,
  ) {
    this.route.data.subscribe((data: { collateral: any; collateralTemplate: any }) => {
      this.collateralData = data.collateral;
      this.collateralTemplateData = data.collateralTemplate?.currencies || [];
      this.qualityOptions = data.collateralTemplate?.options?.qualityOptions || [];
      this.unitOptions = data.collateralTemplate?.options?.unitOptions || [];
    });
  }

  ngOnInit(): void {
    this.editCollateralForm();
    for (const [field, options] of [
      ['quality', this.qualityOptions],
      ['unitType', this.unitOptions],
    ] as const) {
      const original = this.collateralData[field];
      this.collateralForm
        .get(field)
        .addValidators((control) =>
          options.includes(control.value) || (original != null && control.value === original) ? null : { option: true },
        );
      this.collateralForm.get(field).updateValueAndValidity();
    }
  }

  /**
   * Edit Collateral Form
   */
  editCollateralForm() {
    this.collateralForm = this.formBuilder.group({
      name: [this.collateralData.name, [nonBlank, Validators.maxLength(20)]],
      quality: [this.collateralData.quality, [nonBlank, Validators.maxLength(40)]],
      unitType: [this.collateralData.unitType, [nonBlank, Validators.maxLength(10)]],
      basePrice: [
        this.collateralData.basePrice,
        [Validators.required, Validators.min(0.01), Validators.max(999999999999999.99), twoDecimalAmount],
      ],
      pctToBase: [
        this.collateralData.pctToBase,
        [Validators.required, Validators.min(0), Validators.max(100), twoDecimalAmount],
      ],
      currency: [this.collateralData.currency, Validators.required],
    });
  }

  /**
   * Submits the updated Collateral Form
   */
  submit() {
    this.collateralForm.markAllAsTouched();
    if (this.collateralForm.invalid) {
      return;
    }
    const collateral = this.collateralForm.value;
    collateral.locale = this.settingsService.language.code;
    this.productsService.updateCollateral(this.collateralData.id.toString(), collateral).subscribe((response: any) => {
      this.router.navigate(['../'], { relativeTo: this.route });
    });
  }
}

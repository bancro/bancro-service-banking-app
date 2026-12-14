import { finalize, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
/** Angular Imports */
import { Component, OnInit, OnDestroy } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, Validators, UntypedFormControl } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';

/** Custom Services */
import { ProductsService } from '../../products.service';
import { SettingsService } from 'app/settings/settings.service';
import { Dates } from 'app/core/utils/dates';

/**
 * Create Tax Component component.
 */
@Component({
  selector: 'mifosx-create-tax-component',
  templateUrl: './create-tax-component.component.html',
  styleUrls: ['./create-tax-component.component.scss'],
})
export class CreateTaxComponentComponent implements OnInit, OnDestroy {
  saving = false;
  loadingSource = false;
  replacementSource = '';
  private readonly destroyed = new Subject<void>();
  saveError = '';

  /** Minimum start date allowed. */
  minDate = new Date();
  /** Maximum start date allowed. */
  maxDate = new Date();
  /** Tax Component form. */
  taxComponentForm: UntypedFormGroup;
  /** Tax Component template data. */
  taxComponentTemplateData: any;
  /** Credit Account Type data. */
  creditAccountTypeData: any;
  /** Credit Account data. */
  creditAccountData: any;
  /** Debit Account Type data. */
  debitAccountTypeData: any;
  /** Debit Account data. */
  debitAccountData: any;

  /**
   * Retrieves the tax Component template data from `resolve`.
   * @param {FormBuilder} formBuilder Form Builder.
   * @param {ProductsService} productsService Products Service.
   * @param {ActivatedRoute} route Activated Route.
   * @param {Router} router Router for navigation.
   * @param {Dates} dateUtils Date Utils to format date.
   * @param {SettingsService} settingsService Settings Service.
   */
  constructor(
    private formBuilder: UntypedFormBuilder,
    private productsService: ProductsService,
    private route: ActivatedRoute,
    private router: Router,
    private dateUtils: Dates,
    private settingsService: SettingsService,
  ) {
    this.route.data.subscribe((data: { taxComponentTemplate: any }) => {
      this.taxComponentTemplateData = data.taxComponentTemplate;
    });
  }

  /**
   * Creates the tax Component form
   */
  ngOnInit() {
    this.minDate = this.settingsService.minAllowedDate;
    this.maxDate = this.settingsService.maxAllowedDate;
    this.createTaxComponentForm();
    this.setConditionalControls();
    const copyFrom = this.route.snapshot?.queryParamMap?.get('copyFrom');
    if (copyFrom) {
      this.loadReplacement(copyFrom);
    }
  }

  loadReplacement(sourceId: string): void {
    if (!/^[1-9][0-9]*$/.test(sourceId)) {
      this.saveError = 'Tax components / source: choose an existing component before creating replacement mappings.';
      return;
    }
    this.loadingSource = true;
    this.productsService
      .getTaxComponent(sourceId)
      .pipe(
        takeUntil(this.destroyed),
        finalize(() => (this.loadingSource = false)),
      )
      .subscribe({
        next: (source: any) => {
          this.replacementSource = source.name;
          this.taxComponentForm.patchValue({
            name: source.name + ' — revised mapping',
            percentage: source.percentage,
            debitAccountType: source.debitAccountType?.id || '',
            creditAccountType: source.creditAccountType?.id || '',
            startDate: '',
          });
          if (source.debitAccountType?.id) {
            this.taxComponentForm.controls.debitAcountId.setValue(source.debitAccount?.id || '');
          }
          if (source.creditAccountType?.id) {
            this.taxComponentForm.controls.creditAcountId.setValue(source.creditAccount?.id || '');
          }
        },
        error: () => {
          this.saveError =
            'Tax components / source: unable to load the existing mapping. Return to the component and retry.';
        },
      });
  }

  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }

  /**
   * Creates the tax Component form
   */
  createTaxComponentForm() {
    this.creditAccountTypeData = this.debitAccountTypeData = this.taxComponentTemplateData.glAccountTypeOptions;
    this.taxComponentForm = this.formBuilder.group({
      name: ['', Validators.required],
      percentage: [
        '',
        [
          Validators.required,
          Validators.pattern('^(0*[1-9][0-9]*(\\.[0-9]+)?|0+\\.[0-9]*[1-9][0-9]*)$'),
          Validators.max(100),
        ],
      ],
      creditAccountType: [''],
      debitAccountType: [''],
      startDate: ['', Validators.required],
    });
  }

  /**
   * Sets the conditional controls of the tax Component form
   */
  setConditionalControls() {
    this.taxComponentForm.get('debitAccountType').valueChanges.subscribe((debitAccountTypeId) => {
      this.debitAccountData = this.getAccountsData(debitAccountTypeId);
      if (debitAccountTypeId) {
        this.taxComponentForm.setControl('debitAcountId', new UntypedFormControl('', Validators.required));
      } else {
        this.taxComponentForm.removeControl('debitAcountId');
      }
    });
    this.taxComponentForm.get('creditAccountType').valueChanges.subscribe((creditAccountTypeId) => {
      this.creditAccountData = this.getAccountsData(creditAccountTypeId);
      if (creditAccountTypeId) {
        this.taxComponentForm.setControl('creditAcountId', new UntypedFormControl('', Validators.required));
      } else {
        this.taxComponentForm.removeControl('creditAcountId');
      }
    });
  }

  /**
   * @param {number} accountTypeId Account type ID of account type.
   * @returns {any} Accounts data
   */
  getAccountsData(accountTypeId: number) {
    switch (accountTypeId) {
      case 1:
        return this.taxComponentTemplateData.glAccountOptions.assetAccountOptions;
      case 2:
        return this.taxComponentTemplateData.glAccountOptions.liabilityAccountOptions;
      case 3:
        return this.taxComponentTemplateData.glAccountOptions.equityAccountOptions;
      case 4:
        return this.taxComponentTemplateData.glAccountOptions.incomeAccountOptions;
      case 5:
        return this.taxComponentTemplateData.glAccountOptions.expenseAccountOptions;
    }
  }

  /**
   * Submits the tax Component form and creates the tax Component,
   * if successful redirects to Tax Components.
   */
  submit() {
    if (this.saving || this.loadingSource) {
      return;
    }
    this.taxComponentForm.markAllAsTouched();
    if (this.taxComponentForm.invalid) {
      return;
    }
    this.saveError = '';
    const taxComponentFormData = this.taxComponentForm.value;
    const locale = this.settingsService.language.code;
    const dateFormat = this.settingsService.dateFormat;
    const prevStartDate: Date = this.taxComponentForm.value.startDate;
    if (taxComponentFormData.startDate instanceof Date) {
      taxComponentFormData.startDate = this.dateUtils.formatDate(prevStartDate, dateFormat);
    }
    const data = {
      ...taxComponentFormData,
      dateFormat,
      locale,
    };
    this.saving = true;
    this.productsService
      .createTaxComponent(data)
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: (response: any) => {
          this.router.navigate(['../', response.resourceId], { relativeTo: this.route });
        },
        error: (error: any) => {
          this.saveError =
            error?.error?.errors
              ?.map((issue: any) => issue.defaultUserMessage)
              .filter(Boolean)
              .join(' ') ||
            error?.error?.message ||
            'We could not save these details. Your entries are still here; check them and try again.';
        },
      });
  }
}

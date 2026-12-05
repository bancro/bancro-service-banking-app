import { finalize } from 'rxjs/operators';
import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductsService } from 'app/products/products.service';
import { SettingsService } from 'app/settings/settings.service';

@Component({
  selector: 'mifosx-edit-range',
  templateUrl: './edit-range.component.html',
  styleUrls: ['./edit-range.component.scss'],
})
export class EditRangeComponent implements OnInit {
  saving = false;
  saveError = '';

  /** Delinquency Range Data. */
  delinquencyRangeData: any;
  /** Delinquency Range form. */
  delinquencyRangeForm: UntypedFormGroup;

  constructor(
    private formBuilder: UntypedFormBuilder,
    private productsService: ProductsService,
    private route: ActivatedRoute,
    private router: Router,
    private settingsService: SettingsService,
  ) {
    this.route.data.subscribe((data: { delinquencyRange: any }) => {
      this.delinquencyRangeData = data.delinquencyRange;
    });
  }

  ngOnInit(): void {
    this.setInputForm();
  }

  /**
   * Create Input form.
   */
  setInputForm(): void {
    this.delinquencyRangeForm = this.formBuilder.group(
      {
        classification: [this.delinquencyRangeData.classification, [Validators.required]],
        minimumAgeDays: [
          this.delinquencyRangeData.minimumAgeDays,
          [Validators.required, Validators.pattern('^(0*[1-9][0-9]*?)$'), Validators.max(1000)],
        ],
        maximumAgeDays: [
          this.delinquencyRangeData.maximumAgeDays,
          [Validators.pattern('^(0*[1-9][0-9]*?)$'), Validators.max(10000)],
        ],
      },
      {
        validators: (form: UntypedFormGroup) => {
          const { minimumAgeDays, maximumAgeDays } = form.value;
          return maximumAgeDays !== '' && maximumAgeDays != null && Number(maximumAgeDays) < Number(minimumAgeDays)
            ? { rangeOrder: true }
            : null;
        },
      },
    );
  }

  submit(): void {
    if (this.saving) {
      return;
    }
    this.delinquencyRangeForm.markAllAsTouched();
    if (this.delinquencyRangeForm.invalid) {
      return;
    }
    this.saveError = '';
    const delinquencyRangeFormData = this.delinquencyRangeForm.value;
    const locale = this.settingsService.language.code;
    const data = {
      ...delinquencyRangeFormData,
      locale,
    };
    this.saving = true;
    this.productsService
      .updateDelinquencyRange(this.delinquencyRangeData.id, data)
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: (response: any) => {
          this.router.navigate(['../../', response.resourceId], { relativeTo: this.route });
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

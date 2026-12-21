import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
/** Angular Imports. */
import { Component, OnInit, Input, OnDestroy, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

/** Custom Services. */
import { LoansService } from 'app/loans/loans.service';

/**
 * Add Collateral component.
 */
@Component({
  selector: 'mifosx-add-collateral',
  templateUrl: './add-collateral.component.html',
  styleUrls: ['./add-collateral.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AddCollateralComponent implements OnInit, OnDestroy {
  @Input() dataObject: any;
  @Output() savingChange = new EventEmitter<boolean>();
  isSubmitting = false;
  submitError = '';
  private readonly destroyed = new Subject<void>();

  /** Collateral form. */
  collateralForm: UntypedFormGroup;
  /** Loan Id. */
  loanId: string;

  /**
   * Retrieve data from `Resolver`.
   * @param {FormBuilder} formBuilder Form Builder.
   * @param {Router} router Router.
   * @param {ActivatedRoute} route Activated Route.
   * @param {LoansService} LoansService loans service.
   */
  constructor(
    private formBuilder: UntypedFormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private loanService: LoansService,
  ) {}

  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }

  ngOnInit() {
    this.createAddCollateralForm();
  }

  /**
   * Set Collateral form.
   */
  createAddCollateralForm() {
    this.collateralForm = this.formBuilder.group({
      collateralTypeId: ['', Validators.required],
      value: ['', Validators.required],
      description: [''],
    });
  }

  /**
   * Submits collateral form.
   */
  submit() {
    if (this.isSubmitting) {
      return;
    }
    this.collateralForm.markAllAsTouched();
    if (this.collateralForm.invalid) {
      return;
    }
    this.submitError = '';
    this.setSaving(true);
    const loanId = this.route.snapshot.params['loanId'];
    const collateralForm = { ...this.collateralForm.value, locale: 'en' };
    this.loanService
      .createLoanCollateral(loanId, collateralForm)
      .pipe(
        takeUntil(this.destroyed),
        finalize(() => this.setSaving(false)),
      )
      .subscribe({
        next: () => this.router.navigate(['../../loan-collateral'], { relativeTo: this.route }),
        error: () =>
          (this.submitError =
            'The collateral could not be saved. Your details are retained. Please check the account and retry.'),
      });
  }
  private setSaving(value: boolean): void {
    this.isSubmitting = value;
    this.savingChange.emit(value);
  }
}

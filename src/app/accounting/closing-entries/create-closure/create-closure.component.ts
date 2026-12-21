import { Component, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, Subscription } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { AccountingService } from '../../accounting.service';
import { closureDate } from '../closure-date';
@Component({
  selector: 'mifosx-create-closure',
  templateUrl: './create-closure.component.html',
  styleUrls: ['./create-closure.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateClosureComponent implements OnDestroy {
  accountingClosureForm: UntypedFormGroup;
  closure: any = {};
  officeData: any[] = [];
  pending = false;
  error = '';
  notice = '';
  maxDate = '';
  readonly date = closureDate;
  private destroyed = new Subject<void>();
  private request: Subscription;
  constructor(
    private formBuilder: UntypedFormBuilder,
    private service: AccountingService,
    private route: ActivatedRoute,
    private router: Router,
    private auth: AuthenticationService,
    private settings: SettingsService,
  ) {
    route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.request?.unsubscribe();
      this.pending = false;
      this.error = '';
      this.notice = '';
      this.closure = data.glAccountClosure || {};
      this.officeData = data.offices || [];
      this.maxDate = closureDate(this.settings.businessDate);
      this.accountingClosureForm = this.formBuilder.group({
        comments: [this.closure.comments || '', Validators.maxLength(500)],
        officeId: [null, Validators.required],
        closingDate: ['', Validators.required],
      });
    });
  }
  get canSave(): boolean {
    const grants = this.auth.getCredentials()?.permissions || [];
    return grants.includes('ALL_FUNCTIONS') || grants.includes('CREATE_GLCLOSURE');
  }
  submit(): void {
    if (!this.canSave || this.pending || this.notice) {
      return;
    }
    this.accountingClosureForm.markAllAsTouched();
    if (this.accountingClosureForm.invalid) {
      return;
    }
    const value = this.accountingClosureForm.value;
    if (!this.officeData.some((office) => office.id === value.officeId)) {
      this.error = 'Choose an office from the available list.';
      return;
    }
    const closingDate = closureDate(value.closingDate);
    if (!closingDate || closingDate < '2000-01-01' || !this.maxDate || closingDate > this.maxDate) {
      this.error = 'Choose a valid closing date on or before the business date.';
      return;
    }
    const payload = { ...value, closingDate, dateFormat: 'yyyy-MM-dd', locale: this.settings.language.code };
    this.pending = true;
    this.error = '';
    this.request = this.service
      .createAccountingClosure(payload)
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.pending = false)),
      )
      .subscribe({
        next: (result: any) => {
          if (!result?.resourceId) {
            this.notice = 'Request submitted for approval. The saved closing entry remains unchanged until approval.';
            return;
          }
          this.router.navigate(['/accounting/closing-entries/view', result.resourceId]);
        },
        error: () =>
          (this.error =
            'The closing entry could not be saved. Check the date, existing closures and your access. Your entries are retained.'),
      });
  }
  cancel(): void {
    if (!this.pending) {
      this.router.navigate(['/accounting/closing-entries']);
    }
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }
}

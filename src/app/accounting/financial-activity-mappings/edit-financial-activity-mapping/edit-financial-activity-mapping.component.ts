import { Component, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, Subscription } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { AccountingService } from '../../accounting.service';
@Component({
  selector: 'mifosx-edit-financial-activity-mapping',
  templateUrl: './edit-financial-activity-mapping.component.html',
  styleUrls: ['./edit-financial-activity-mapping.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditFinancialActivityMappingComponent implements OnDestroy {
  financialActivityMappingForm: UntypedFormGroup;
  mapping: any = {};
  glAccountOptions: any = {};
  glAccountData: any[] = [];
  financialActivityData: any[] = [];
  pending = false;
  error = '';
  notice = '';
  private destroyed = new Subject<void>();
  private request: Subscription;
  private changes: Subscription;
  private currentActivity: number;
  constructor(
    private formBuilder: UntypedFormBuilder,
    private accountingService: AccountingService,
    private route: ActivatedRoute,
    private router: Router,
    private auth: AuthenticationService,
  ) {
    route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.request?.unsubscribe();
      this.changes?.unsubscribe();
      this.pending = false;
      this.error = '';
      this.notice = '';
      const template = data.financialActivityAccountAndTemplate || {};
      this.mapping = template;
      this.glAccountOptions = template.glAccountOptions || {};
      this.financialActivityData = template.financialActivityOptions || [];
      this.financialActivityMappingForm = this.formBuilder.group({
        financialActivityId: [this.mapping.financialActivityData?.id || null, Validators.required],
        glAccountId: [this.mapping.glAccountData?.id || null, Validators.required],
      });
      this.setOptions(false);
      this.changes = this.financialActivityMappingForm.get('financialActivityId').valueChanges.subscribe((id) => {
        if (id !== this.currentActivity) {
          this.setOptions(true);
        }
      });
    });
  }
  get canSave(): boolean {
    const grants = this.auth.getCredentials()?.permissions || [];
    return (
      !!this.mapping.id && (grants.includes('ALL_FUNCTIONS') || grants.includes('UPDATE_FINANCIALACTIVITYACCOUNT'))
    );
  }
  label(value: string): string {
    return (value || '').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (letter) => letter.toUpperCase());
  }
  setOptions(clear: boolean): void {
    this.currentActivity = this.financialActivityMappingForm.get('financialActivityId').value;
    const activity = this.financialActivityData.find((item) => item.id === this.currentActivity);
    const fields: Record<string, string> = {
      ASSET: 'assetAccountOptions',
      LIABILITY: 'liabilityAccountOptions',
      EQUITY: 'equityAccountOptions',
      INCOME: 'incomeAccountOptions',
      EXPENSE: 'expenseAccountOptions',
    };
    this.glAccountData = this.glAccountOptions[fields[activity?.mappedGLAccountType]] || [];
    if (clear) {
      this.financialActivityMappingForm.get('glAccountId').setValue(null);
      this.financialActivityMappingForm.get('glAccountId').markAsDirty();
    }
  }
  submit(): void {
    if (!this.canSave || this.pending || this.notice) {
      return;
    }
    this.financialActivityMappingForm.markAllAsTouched();
    if (this.financialActivityMappingForm.invalid) {
      return;
    }
    const value = this.financialActivityMappingForm.value;
    if (
      !this.financialActivityData.some((item) => item.id === value.financialActivityId) ||
      !this.glAccountData.some((item) => item.id === value.glAccountId)
    ) {
      this.error = 'Choose an activity and a compatible account from the available options.';
      return;
    }
    const payload: any = { ...value };
    if (value.financialActivityId === this.mapping.financialActivityData?.id) {
      delete payload.financialActivityId;
    }
    if (value.glAccountId === this.mapping.glAccountData?.id) {
      delete payload.glAccountId;
    }
    if (!Object.keys(payload).length) {
      return;
    }
    this.pending = true;
    this.error = '';
    this.request = this.accountingService
      .updateFinancialActivityAccount(this.mapping.id, payload)
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.pending = false)),
      )
      .subscribe({
        next: (result: any) => {
          if (!result?.resourceId) {
            this.notice = 'Request submitted for approval. The saved mapping remains unchanged until approval.';
            return;
          }
          this.router.navigate(['/accounting/financial-activity-mappings/view', result.resourceId]);
        },
        error: () =>
          (this.error =
            'The mapping could not be saved. Check whether this activity is already mapped and that the account has the correct type. Your selection is retained.'),
      });
  }
  cancel(): void {
    if (!this.pending) {
      this.router.navigate(['/accounting/financial-activity-mappings/view', this.mapping.id]);
    }
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.changes?.unsubscribe();
  }
}

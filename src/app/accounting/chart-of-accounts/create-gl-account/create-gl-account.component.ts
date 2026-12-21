import {
  Component,
  OnDestroy,
  AfterViewInit,
  ViewChild,
  TemplateRef,
  ElementRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { Subject, Subscription, combineLatest } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { AccountingService } from '../../accounting.service';
import { MatDialog } from '@angular/material/dialog';
import { PopoverService } from '../../../configuration-wizard/popover/popover.service';
import { ConfigurationWizardService } from '../../../configuration-wizard/configuration-wizard.service';
import { ContinueSetupDialogComponent } from '../../../configuration-wizard/continue-setup-dialog/continue-setup-dialog.component';
@Component({
  selector: 'mifosx-create-gl-account',
  templateUrl: './create-gl-account.component.html',
  styleUrls: ['./create-gl-account.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateGlAccountComponent implements OnDestroy, AfterViewInit {
  glAccountForm: UntypedFormGroup;
  glAccount: any = {};
  template: any = {};
  accountTypeData: any[] = [];
  accountUsageData: any[] = [];
  parentData: any[] = [];
  tagData: any[] = [];
  pending = false;
  error = '';
  notice = '';
  parentId: number = null;
  accountTypeId: number = null;
  private destroyed = new Subject<void>();
  private request: Subscription;
  private formChanges: Subscription;
  private original: any = {};
  private currentType: number;
  private timer: ReturnType<typeof setTimeout>;
  @ViewChild('accountFormRef') accountFormRef: ElementRef<any>;
  @ViewChild('templateAccountFormRef') templateAccountFormRef: TemplateRef<any>;
  constructor(
    private formBuilder: UntypedFormBuilder,
    private accountingService: AccountingService,
    private route: ActivatedRoute,
    private router: Router,
    private auth: AuthenticationService,
    public configurationWizardService: ConfigurationWizardService,
    private popoverService: PopoverService,
    public dialog: MatDialog,
  ) {
    combineLatest([route.data, route.queryParamMap])
      .pipe(takeUntil(this.destroyed))
      .subscribe(([data, params]) => {
        this.request?.unsubscribe();
        this.pending = false;
        this.error = '';
        this.notice = '';
        this.template = data.chartOfAccountsTemplate || {};
        this.glAccount = {};
        this.accountTypeData = this.template.accountTypeOptions || [];
        this.accountUsageData = this.template.usageOptions || [];
        this.parentId = Number(params.get('parent')) || null;
        this.accountTypeId = Number(params.get('accountType')) || null;
        this.createGlAccountForm();
      });
  }
  get canSave(): boolean {
    const permissions = this.auth.getCredentials()?.permissions || [];
    return permissions.includes('ALL_FUNCTIONS') || permissions.includes('CREATE_GLACCOUNT');
  }
  createGlAccountForm(): void {
    this.formChanges?.unsubscribe();
    this.glAccountForm = this.formBuilder.group({
      type: [
        this.glAccount.type?.id || this.accountTypeId,
        [Validators.required, Validators.min(1), Validators.max(5)],
      ],
      name: [this.glAccount.name || '', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(200)]],
      usage: [this.glAccount.usage?.id || null, Validators.required],
      glCode: [this.glAccount.glCode || '', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(45)]],
      parentId: [this.glAccount.parentId || this.glAccount.parent?.id || this.parentId || null],
      tagId: [this.glAccount.tagId?.id || null],
      manualEntriesAllowed: [this.glAccount.manualEntriesAllowed ?? true],
      description: [this.glAccount.description || '', Validators.maxLength(500)],
    });
    this.setOptions(false);
    this.original = { ...this.glAccountForm.value };
    this.formChanges = this.glAccountForm
      .get('type')
      .valueChanges.pipe(takeUntil(this.destroyed))
      .subscribe((type) => {
        if (type !== this.currentType) {
          this.setOptions(true);
        }
      });
  }
  setOptions(clear: boolean): void {
    const keys: Record<number, string[]> = {
      1: ['assetHeaderAccountOptions', 'allowedAssetsTagOptions'],
      2: ['liabilityHeaderAccountOptions', 'allowedLiabilitiesTagOptions'],
      3: ['equityHeaderAccountOptions', 'allowedEquityTagOptions'],
      4: ['incomeHeaderAccountOptions', 'allowedIncomeTagOptions'],
      5: ['expenseHeaderAccountOptions', 'allowedExpensesTagOptions'],
    };
    this.currentType = this.glAccountForm.get('type').value;
    const fields = keys[this.currentType] || [];
    this.parentData = (this.template[fields[0]] || []).filter((item: any) => item.id !== this.glAccount.id);
    this.tagData = this.template[fields[1]] || [];
    if (clear) {
      for (const field of ['parentId', 'tagId']) {
        this.glAccountForm.get(field).setValue(null);
        this.glAccountForm.get(field).markAsDirty();
      }
    }
  }
  invalid(field: string): boolean {
    const control = this.glAccountForm.get(field);
    return control.touched && control.invalid;
  }
  submit(): void {
    if (!this.canSave || this.pending || this.notice) {
      return;
    }
    this.glAccountForm.markAllAsTouched();
    if (this.glAccountForm.invalid) {
      return;
    }
    const value = this.glAccountForm.value;
    if (
      !this.accountTypeData.some((item) => item.id === value.type) ||
      !this.accountUsageData.some((item) => item.id === value.usage) ||
      (value.parentId && !this.parentData.some((item) => item.id === value.parentId)) ||
      (value.tagId && !this.tagData.some((item) => item.id === value.tagId))
    ) {
      this.error = 'Choose an account type, usage, parent and tag from the available options.';
      return;
    }
    const payload: any = {};
    Object.keys(value).forEach((field) => {
      payload[field] = ['name', 'glCode'].includes(field)
        ? value[field].trim()
        : field === 'description'
        ? value[field].trim() || null
        : value[field];
    });
    if (!Object.keys(payload).length) {
      return;
    }
    this.pending = true;
    this.error = '';
    this.request = this.accountingService
      .createGlAccount(payload)
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.pending = false)),
      )
      .subscribe({
        next: (result: any) => {
          if (!result?.resourceId) {
            this.notice = 'Request submitted for approval. Return to the chart of accounts to review the saved state.';
            return;
          }
          if (this.configurationWizardService.showChartofAccounts) {
            this.configurationWizardService.showChartofAccounts = false;
            this.openDialog();
            return;
          }
          this.router.navigate(['/accounting/chart-of-accounts/gl-accounts/view', result.resourceId]);
        },
        error: () =>
          (this.error =
            'The account could not be saved. Check the code, selected options and whether the account is already in use. Your edits are retained.'),
      });
  }
  cancel(): void {
    if (!this.pending) {
      this.router.navigate(
        this.parentId
          ? ['/accounting/chart-of-accounts/gl-accounts/view', this.parentId]
          : ['/accounting/chart-of-accounts'],
      );
    }
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.formChanges?.unsubscribe();
    clearTimeout(this.timer);
  }
  ngAfterViewInit(): void {
    if (this.configurationWizardService.showChartofAccountsForm) {
      this.timer = setTimeout(
        () => this.popoverService.open(this.templateAccountFormRef, this.accountFormRef, 'bottom', true, {}),
        200,
      );
    }
  }
  nextStep(): void {
    this.configurationWizardService.showChartofAccountsForm = false;
    this.configurationWizardService.showAccountsLinked = true;
    this.router.navigate(['/accounting']);
  }
  previousStep(): void {
    this.configurationWizardService.showChartofAccountsForm = false;
    this.configurationWizardService.showChartofAccountsList = true;
    this.router.navigate(['/accounting/chart-of-accounts']);
  }
  openDialog(): void {
    this.dialog
      .open(ContinueSetupDialogComponent, { data: { stepName: 'GL account' } })
      .afterClosed()
      .pipe(takeUntil(this.destroyed))
      .subscribe((response) => {
        if (response?.step === 2) {
          this.configurationWizardService.showChartofAccountsForm = true;
          this.createGlAccountForm();
        } else if (response?.step === 3) {
          this.nextStep();
        } else {
          this.cancel();
        }
      });
  }
}

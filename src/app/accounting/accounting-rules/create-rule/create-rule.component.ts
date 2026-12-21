import { Component, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, Subscription } from 'rxjs';
import { finalize, takeUntil, timeout } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { AccountingService } from '../../accounting.service';
import { oneOfTheFieldsIsRequiredValidator } from '../one-of-the-fields-is-required.validator';
@Component({
  selector: 'mifosx-create-rule',
  templateUrl: './create-rule.component.html',
  styleUrls: ['./create-rule.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateRuleComponent implements OnDestroy {
  accountingRule: any = {};
  accountingRuleForm: UntypedFormGroup;
  officeData: any[] = [];
  glAccountData: any[] = [];
  debitTagData: any[] = [];
  creditTagData: any[] = [];
  pending = false;
  error = '';
  notice = '';
  readonly sides = ['debit', 'credit'];
  private destroyed = new Subject<void>();
  private request: Subscription;
  private changes = new Subscription();
  constructor(
    private formBuilder: UntypedFormBuilder,
    private accountingService: AccountingService,
    private route: ActivatedRoute,
    private router: Router,
    private auth: AuthenticationService,
  ) {
    route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.request?.unsubscribe();
      this.changes.unsubscribe();
      this.changes = new Subscription();
      this.pending = false;
      this.error = '';
      this.notice = '';
      const template = data.accountingRulesTemplate || {};
      this.accountingRule = {};
      this.officeData = template.allowedOffices || [];
      this.glAccountData = template.allowedAccounts || [];
      this.debitTagData = template.allowedDebitTagOptions || [];
      this.creditTagData = template.allowedCreditTagOptions || [];
      this.createAccountingRuleForm();
    });
  }
  get canSave(): boolean {
    const grants = this.auth.getCredentials()?.permissions || [];
    return grants.includes('ALL_FUNCTIONS') || grants.includes('CREATE_ACCOUNTINGRULE');
  }
  createAccountingRuleForm(): void {
    const rule = this.accountingRule;
    this.accountingRuleForm = this.formBuilder.group(
      {
        name: [rule.name || '', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)]],
        officeId: [rule.officeId || null, Validators.required],
        description: [rule.description || '', Validators.maxLength(500)],
        debitRuleType: [
          rule.debitAccounts?.length ? 'fixedAccount' : rule.debitTags?.length ? 'listOfAccounts' : 'fixedAccount',
        ],
        accountToDebit: [rule.debitAccounts?.[0]?.id || null],
        debitTags: [(rule.debitTags || []).map((item: any) => item.tag.id)],
        allowMultipleDebitEntries: [!!rule.allowMultipleDebitEntries],
        creditRuleType: [
          rule.creditAccounts?.length ? 'fixedAccount' : rule.creditTags?.length ? 'listOfAccounts' : 'fixedAccount',
        ],
        accountToCredit: [rule.creditAccounts?.[0]?.id || null],
        creditTags: [(rule.creditTags || []).map((item: any) => item.tag.id)],
        allowMultipleCreditEntries: [!!rule.allowMultipleCreditEntries],
      },
      { validators: oneOfTheFieldsIsRequiredValidator },
    );
    this.sides.forEach((side) => {
      this.syncAccountMode(side);
      this.changes.add(
        this.accountingRuleForm.get(side + 'RuleType').valueChanges.subscribe(() => {
          this.accountingRuleForm.patchValue({
            [this.accountField(side)]: null,
            [side + 'Tags']: [],
            [this.multipleField(side)]: false,
          });
          this.syncAccountMode(side);
        }),
      );
    });
  }
  private syncAccountMode(side: string): void {
    // A removed required GL selector can leave its control invalid until revalidation.
    // Only the selected mode participates in form validity and submission.
    const account = this.accountingRuleForm.get(this.accountField(side));
    if (this.accountingRuleForm.get(side + 'RuleType').value === 'fixedAccount') {
      account.enable({ emitEvent: false });
    } else {
      account.disable({ emitEvent: false });
    }
  }
  accountField(side: string): string {
    return side === 'debit' ? 'accountToDebit' : 'accountToCredit';
  }
  multipleField(side: string): string {
    return side === 'debit' ? 'allowMultipleDebitEntries' : 'allowMultipleCreditEntries';
  }
  tags(side: string): any[] {
    return side === 'debit' ? this.debitTagData : this.creditTagData;
  }
  toggleTag(side: string, id: number, selected: boolean): void {
    if (this.pending || !this.canSave) {
      return;
    }
    const control = this.accountingRuleForm.get(side + 'Tags');
    const ids = control.value || [];
    control.setValue(selected ? Array.from(new Set([...ids, id])) : ids.filter((value: number) => value !== id));
    control.markAsDirty();
    control.markAsTouched();
  }
  invalid(field: string): boolean {
    const control = this.accountingRuleForm.get(field);
    return control.touched && control.invalid;
  }
  submit(): void {
    if (this.pending || this.notice || !this.canSave) {
      return;
    }
    this.accountingRuleForm.markAllAsTouched();
    if (this.accountingRuleForm.invalid) {
      return;
    }
    const value = this.accountingRuleForm.value;
    if (
      !this.officeData.some((item) => item.id === value.officeId) ||
      this.sides.some((side) =>
        value[side + 'RuleType'] === 'fixedAccount'
          ? !this.glAccountData.some((item) => item.id === value[this.accountField(side)])
          : value[side + 'Tags'].some((id: number) => !this.tags(side).some((item) => item.id === id)),
      )
    ) {
      this.error = 'Choose an office, accounts and tags from the available options.';
      return;
    }
    const payload: any = {
      name: value.name.trim(),
      officeId: value.officeId,
      description: value.description.trim() || null,
    };
    this.sides.forEach((side) => {
      if (value[side + 'RuleType'] === 'fixedAccount') {
        payload[this.accountField(side)] = value[this.accountField(side)];
        payload[this.multipleField(side)] = false;
      } else {
        payload[side + 'Tags'] = [...value[side + 'Tags']];
        payload[this.multipleField(side)] = !!value[this.multipleField(side)];
      }
    });
    this.pending = true;
    this.error = '';
    this.request = this.accountingService
      .createAccountingRule(payload)
      .pipe(
        timeout(30000),
        takeUntil(this.destroyed),
        finalize(() => (this.pending = false)),
      )
      .subscribe({
        next: (result: any) => {
          if (!result?.resourceId) {
            this.notice = 'Request submitted for approval. The saved rule remains unchanged until approval.';
            return;
          }
          this.router.navigate(['/accounting/accounting-rules/view', result.resourceId]);
        },
        error: () =>
          (this.error =
            'The rule could not be saved. Check its name and selected accounts or tags. Your input is retained.'),
      });
  }
  cancel(): void {
    if (!this.pending) {
      this.router.navigate(['/accounting/accounting-rules']);
    }
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    this.changes.unsubscribe();
  }
}

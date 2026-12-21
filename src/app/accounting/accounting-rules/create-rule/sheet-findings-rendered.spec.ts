import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { AccountingService } from '../../accounting.service';
import { CreateRuleComponent } from './create-rule.component';

describe('Sheet findings: rendered tag accounting rule', () => {
  it('enables Save after switching fixed credit to valid tags', async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [CreateRuleComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              accountingRulesTemplate: {
                allowedOffices: [{ id: 1, name: 'Head Office' }],
                allowedAccounts: [{ id: 7, glCode: 'EXP0039', name: 'Expense' }],
                allowedDebitTagOptions: [],
                allowedCreditTagOptions: [{ id: 4, name: 'Bank Accounts' }],
              },
            }),
          },
        },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: ['ALL_FUNCTIONS'] }) } },
        { provide: AccountingService, useValue: {} },
      ],
    }).compileComponents();
    const f = TestBed.createComponent(CreateRuleComponent);
    f.detectChanges();
    const c = f.componentInstance;
    c.accountingRuleForm.patchValue({ name: 'Synthetic tagged credit', officeId: 1, accountToDebit: 7 });
    c.accountingRuleForm.get('creditRuleType').setValue('listOfAccounts');
    f.detectChanges();
    const tag: HTMLInputElement = f.nativeElement.querySelector('.rule-tags input');
    tag.click();
    f.detectChanges();
    expect(c.accountingRuleForm.get('creditTags').value).toEqual([4]);
    expect(c.accountingRuleForm.valid)
      .withContext(
        JSON.stringify(Object.entries(c.accountingRuleForm.controls).map(([key, value]) => [key, value.errors])),
      )
      .toBe(true);
    expect(f.nativeElement.querySelector('button[type=submit]').disabled).toBe(false);
    c.accountingRuleForm.get('creditRuleType').setValue('fixedAccount');
    f.detectChanges();
    expect(c.accountingRuleForm.invalid).toBe(true);
    expect(f.nativeElement.querySelector('button[type=submit]').disabled).toBe(true);
    c.accountingRuleForm.get('accountToCredit').setValue(7);
    f.detectChanges();
    expect(c.accountingRuleForm.valid).toBe(true);
  });
});

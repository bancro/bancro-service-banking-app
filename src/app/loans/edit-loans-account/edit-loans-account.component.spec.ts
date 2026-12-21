import { LoansModule } from 'app/loans/loans.module';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SettingsService } from 'app/settings/settings.service';
import { ApplicationDraftsService } from 'app/shared/application-drafts/application-drafts.service';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditLoansAccountComponent } from './edit-loans-account.component';

describe('EditLoansAccountComponent', () => {
  let component: EditLoansAccountComponent;
  let fixture: ComponentFixture<EditLoansAccountComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [LoansModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              loansAccountAndTemplate: {
                id: 74,
                clientId: 46,
                productId: 1,
                loanProductId: 1,
                accountNo: '000000074',
                principal: 12500,
                interestRatePerPeriod: 3,
                productOptions: [{ id: 1, name: 'Synthetic product' }],
                currency: { code: 'NGN', decimalPlaces: 2 },
                timeline: { submittedOnDate: [2026, 12, 1] },
                charges: [],
                collateral: [],
                summary: { totalPendingForApprovalShares: 10 },
                purchasedShares: [{ purchasedDate: [2026, 12, 1] }],
                status: { id: 100, value: 'Submitted and pending approval' },
                interestRateFrequencyType: { id: 2, value: 'Per month' },
                repaymentFrequencyType: { id: 2 },
                termPeriodFrequencyType: { id: 2 },
                amortizationType: { id: 1 },
                interestType: { id: 1 },
                interestCalculationPeriodType: { id: 1 },
              },
            }),
            snapshot: { params: { loanId: 74, savingAccountId: 74 }, queryParams: {} },
            parent: { data: of({}), snapshot: { params: { clientId: 46 } } },
          },
        },
        {
          provide: SettingsService,
          useValue: { businessDate: new Date(2026, 11, 4), dateFormat: 'dd MMMM yyyy', language: { code: 'en' } },
        },
        { provide: ApplicationDraftsService, useValue: { list: () => of({ pageItems: [], totalFilteredRecords: 0 }) } },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditLoansAccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders real edit steps and scopes drafts to the existing account', () => {
    expect(component.loansAccountTermsForm.get('principalAmount').value).toBe(12500);
    expect(component.loansAccountTermsForm.get('interestRatePerPeriod').value).toBe(3);
    expect(component.draftScope).toEqual({ workflow: 'loan', context: 'account', entityId: 74 });
    expect(fixture.nativeElement.querySelector('mifosx-application-drafts')).not.toBeNull();
  });
});

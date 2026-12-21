import { RecurringDepositsModule } from 'app/deposits/recurring-deposits/recurring-deposits.module';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SettingsService } from 'app/settings/settings.service';
import { ApplicationDraftsService } from 'app/shared/application-drafts/application-drafts.service';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditRecurringDepositAccountComponent } from './edit-recurring-deposit-account.component';

describe('EditRecurringDepositAccountComponent', () => {
  let component: EditRecurringDepositAccountComponent;
  let fixture: ComponentFixture<EditRecurringDepositAccountComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RecurringDepositsModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              recurringDepositsAccountAndTemplate: {
                id: 74,
                clientId: 46,
                productId: 1,
                loanProductId: 1,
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
            parent: { snapshot: { params: { clientId: 46 } } },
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
    fixture = TestBed.createComponent(EditRecurringDepositAccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders real edit steps and scopes drafts to the existing account', () => {
    expect(component.draftScope).toEqual({ workflow: 'recurring-deposit', context: 'account', entityId: 74 });
    expect(fixture.nativeElement.querySelector('mifosx-application-drafts')).not.toBeNull();
  });
});

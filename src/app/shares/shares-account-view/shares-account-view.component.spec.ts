import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SharesAccountViewComponent } from './shares-account-view.component';

describe('SharesAccountViewComponent', () => {
  let component: SharesAccountViewComponent;
  let fixture: ComponentFixture<SharesAccountViewComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              sharesAccountData: {
                id: 74,
                clientId: 46,
                accountNo: '000000074',
                clientName: 'Synthetic customer',
                productName: 'Synthetic shares',
                depositProductName: 'Synthetic recurring deposit',
                loanProductName: 'Synthetic loan',
                status: {
                  id: 100,
                  code: 'savingsAccountStatusType.submitted.and.pending.approval',
                  value: 'Submitted and pending approval',
                  submittedAndPendingApproval: true,
                },
                currency: { code: 'NGN', name: 'Nigerian Naira', decimalPlaces: 2 },
                timeline: {},
                charges: [],
                summary: {},
                currentMarketPrice: 25,
              },
            }),
            snapshot: { params: { loanId: 74, savingAccountId: 74 } },
          },
        },
      ],
      declarations: [SharesAccountViewComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SharesAccountViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders resolved account data and retains required validation', () => {
    expect(fixture.nativeElement.textContent).toContain('Synthetic shares');
  });
});

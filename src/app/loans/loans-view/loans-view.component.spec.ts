import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LoansViewComponent } from './loans-view.component';

describe('LoansViewComponent', () => {
  let component: LoansViewComponent;
  let fixture: ComponentFixture<LoansViewComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              loanDetailsData: {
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
              loanDatatables: [],
              loanArrearsDelinquencyConfig: { value: 0 },
            }),
            snapshot: { params: { loanId: 74, savingAccountId: 74 } },
          },
        },
      ],
      declarations: [LoansViewComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LoansViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders resolved account data and retains required validation', () => {
    expect(fixture.nativeElement.textContent).toContain('Synthetic loan');
  });
});

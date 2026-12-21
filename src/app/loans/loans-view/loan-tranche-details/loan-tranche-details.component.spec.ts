import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LoanTrancheDetailsComponent } from './loan-tranche-details.component';

describe('LoanTrancheDetailsComponent', () => {
  let component: LoanTrancheDetailsComponent;
  let fixture: ComponentFixture<LoanTrancheDetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [LoanTrancheDetailsComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            parent: {
              data: of({
                loanDetailsData: {
                  id: 74,
                  disbursementDetails: [],
                  emiAmountVariations: [],
                  approvedPrincipal: 50000,
                  status: { value: 'Active' },
                  currency: { code: 'NGN' },
                },
              }),
              parent: {
                snapshot: {
                  paramMap: convertToParamMap({ clientId: '46' }),
                  data: {
                    loanDetailsData: {
                      id: 74,
                      disbursementDetails: [],
                      approvedPrincipal: 50000,
                      status: { value: 'Active' },
                      currency: { code: 'NGN' },
                    },
                  },
                },
              },
            },
          },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LoanTrancheDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders resolved account data', () => {
    expect(component.currentPrincipalAmount).toBe(50000);
    expect(component.disbursementDataSource).toEqual([]);
  });
});

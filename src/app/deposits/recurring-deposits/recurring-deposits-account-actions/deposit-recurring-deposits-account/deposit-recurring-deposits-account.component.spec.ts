import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DepositRecurringDepositsAccountComponent } from './deposit-recurring-deposits-account.component';

describe('DepositRecurringDepositsAccountComponent', () => {
  let component: DepositRecurringDepositsAccountComponent;
  let fixture: ComponentFixture<DepositRecurringDepositsAccountComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [DepositRecurringDepositsAccountComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              params: {},
              data: {
                recurringDepositsAccountActionData: {
                  amount: 100,
                  paymentTypeOptions: [{ id: 1, name: 'Cash' }],
                  outstandingChargeAmount: 0,
                },
              },
              paramMap: convertToParamMap({}),
              queryParams: {},
            },
            data: of({
              recurringDepositsAccountActionData: {
                amount: 100,
                paymentTypeOptions: [{ id: 1, name: 'Cash' }],
                outstandingChargeAmount: 0,
              },
            }),
            params: of({}),
            queryParams: of({}),
            fragment: of(null),
            parent: {
              snapshot: {
                params: { recurringDepositAccountId: '42' },
                data: {},
                paramMap: convertToParamMap({ recurringDepositAccountId: '42' }),
              },
              parent: null,
            },
          },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DepositRecurringDepositsAccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.accountId).toBe('42');
  });
});

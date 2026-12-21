import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CloseRecurringDepositsAccountComponent } from './close-recurring-deposits-account.component';

describe('CloseRecurringDepositsAccountComponent', () => {
  let component: CloseRecurringDepositsAccountComponent;
  let fixture: ComponentFixture<CloseRecurringDepositsAccountComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [CloseRecurringDepositsAccountComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              params: {},
              data: {
                recurringDepositsAccountActionData: {
                  onAccountClosureOptions: [{ id: 1, value: 'Withdraw' }],
                  maturityAmount: 100,
                  paymentTypeOptions: [{ id: 1, name: 'Cash' }],
                },
              },
              paramMap: convertToParamMap({}),
              queryParams: {},
            },
            data: of({
              recurringDepositsAccountActionData: {
                onAccountClosureOptions: [{ id: 1, value: 'Withdraw' }],
                maturityAmount: 100,
                paymentTypeOptions: [{ id: 1, name: 'Cash' }],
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
    fixture = TestBed.createComponent(CloseRecurringDepositsAccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.accountId).toBe('42');
  });
});

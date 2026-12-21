import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CloseFixedDepositsAccountComponent } from './close-fixed-deposits-account.component';

describe('CloseFixedDepositsAccountComponent', () => {
  let component: CloseFixedDepositsAccountComponent;
  let fixture: ComponentFixture<CloseFixedDepositsAccountComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [CloseFixedDepositsAccountComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              params: {},
              data: {
                fixedDepositsAccountActionData: {
                  savingsAccounts: [],
                  onAccountClosureOptions: [{ id: 1, value: 'Withdraw' }],
                  maturityAmount: 100,
                },
              },
              paramMap: convertToParamMap({}),
              queryParams: {},
            },
            data: of({
              fixedDepositsAccountActionData: {
                savingsAccounts: [],
                onAccountClosureOptions: [{ id: 1, value: 'Withdraw' }],
                maturityAmount: 100,
              },
            }),
            params: of({}),
            queryParams: of({}),
            fragment: of(null),
            parent: {
              snapshot: {
                params: { fixedDepositAccountId: '42' },
                data: {},
                paramMap: convertToParamMap({ fixedDepositAccountId: '42' }),
              },
              parent: null,
            },
          },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CloseFixedDepositsAccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.accountId).toBe('42');
  });
});

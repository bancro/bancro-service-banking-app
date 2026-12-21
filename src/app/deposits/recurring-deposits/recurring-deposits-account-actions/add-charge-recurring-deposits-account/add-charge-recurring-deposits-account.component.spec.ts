import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddChargeRecurringDepositsAccountComponent } from './add-charge-recurring-deposits-account.component';

describe('AddChargeRecurringDepositsAccountComponent', () => {
  let component: AddChargeRecurringDepositsAccountComponent;
  let fixture: ComponentFixture<AddChargeRecurringDepositsAccountComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [AddChargeRecurringDepositsAccountComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              params: {},
              data: {
                recurringDepositsAccountActionData: {
                  chargeOptions: [{ id: 1, name: 'Fee', currency: { code: 'NGN', name: 'Nigerian Naira' } }],
                },
              },
              paramMap: convertToParamMap({}),
              queryParams: {},
            },
            data: of({
              recurringDepositsAccountActionData: {
                chargeOptions: [{ id: 1, name: 'Fee', currency: { code: 'NGN', name: 'Nigerian Naira' } }],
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
    fixture = TestBed.createComponent(AddChargeRecurringDepositsAccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.recurringDepositAccountId).toBe('42');
  });
});

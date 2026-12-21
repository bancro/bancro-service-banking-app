import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddChargeFixedDepositsAccountComponent } from './add-charge-fixed-deposits-account.component';

describe('AddChargeFixedDepositsAccountComponent', () => {
  let component: AddChargeFixedDepositsAccountComponent;
  let fixture: ComponentFixture<AddChargeFixedDepositsAccountComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [AddChargeFixedDepositsAccountComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              params: {},
              data: {
                fixedDepositsAccountActionData: {
                  chargeOptions: [{ id: 1, name: 'Fee', currency: { code: 'NGN', name: 'Nigerian Naira' } }],
                },
              },
              paramMap: convertToParamMap({}),
              queryParams: {},
            },
            data: of({
              fixedDepositsAccountActionData: {
                chargeOptions: [{ id: 1, name: 'Fee', currency: { code: 'NGN', name: 'Nigerian Naira' } }],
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
    fixture = TestBed.createComponent(AddChargeFixedDepositsAccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.fixedDepositAccountId).toBe('42');
  });
});

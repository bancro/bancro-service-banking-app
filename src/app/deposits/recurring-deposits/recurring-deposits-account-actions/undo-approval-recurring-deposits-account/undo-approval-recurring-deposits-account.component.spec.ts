import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UndoApprovalRecurringDepositsAccountComponent } from './undo-approval-recurring-deposits-account.component';

describe('UndoApprovalRecurringDepositsAccountComponent', () => {
  let component: UndoApprovalRecurringDepositsAccountComponent;
  let fixture: ComponentFixture<UndoApprovalRecurringDepositsAccountComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [UndoApprovalRecurringDepositsAccountComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { params: {}, data: {}, paramMap: convertToParamMap({}) },
            data: of({}),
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
    fixture = TestBed.createComponent(UndoApprovalRecurringDepositsAccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.accountId).toBe('42');
    expect(fixture.nativeElement.querySelector('form')).toBeTruthy();
  });
});

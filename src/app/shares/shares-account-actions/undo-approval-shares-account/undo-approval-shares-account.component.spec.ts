import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UndoApprovalSharesAccountComponent } from './undo-approval-shares-account.component';

describe('UndoApprovalSharesAccountComponent', () => {
  let component: UndoApprovalSharesAccountComponent;
  let fixture: ComponentFixture<UndoApprovalSharesAccountComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [UndoApprovalSharesAccountComponent],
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
                params: { shareAccountId: '42' },
                data: {},
                paramMap: convertToParamMap({ shareAccountId: '42' }),
              },
              parent: null,
            },
          },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UndoApprovalSharesAccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.accountId).toBe('42');
    expect(fixture.nativeElement.querySelector('form')).toBeTruthy();
  });
});

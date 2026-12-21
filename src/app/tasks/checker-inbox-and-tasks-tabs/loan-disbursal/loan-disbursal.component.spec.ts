import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LoanDisbursalComponent } from './loan-disbursal.component';

describe('LoanDisbursalComponent', () => {
  let component: LoanDisbursalComponent;
  let fixture: ComponentFixture<LoanDisbursalComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              loansData: {
                pageItems: [
                  {
                    id: 1,
                    clientId: 46,
                    clientName: 'Synthetic borrower',
                    loanProductName: 'Synthetic loan',
                    accountNo: '0001',
                    principal: 1000,
                    status: { waitingForDisbursal: true },
                  },
                  { id: 2, status: { waitingForDisbursal: false } },
                ],
              },
            }),
            snapshot: { params: { name: 'Withdrawal', savingAccountId: 74 } },
          },
        },
      ],
      declarations: [LoanDisbursalComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LoanDisbursalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('uses resolved records and validates the permitted action', () => {
    expect(component.dataSource.data.map((row) => row.id)).toEqual([1]);
    component.masterToggle();
    expect(component.selection.selected.length).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('Synthetic borrower');
  });
});

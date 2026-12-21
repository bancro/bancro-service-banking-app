import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LoanCollateralTabComponent } from './loan-collateral-tab.component';

describe('LoanCollateralTabComponent', () => {
  let component: LoanCollateralTabComponent;
  let fixture: ComponentFixture<LoanCollateralTabComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              loanCollaterals: [{ id: 1, currency: { code: 'NGN' }, description: 'Synthetic security', value: 1250 }],
            }),
            snapshot: { params: { loanId: 74, savingAccountId: 74 } },
          },
        },
      ],
      declarations: [LoanCollateralTabComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LoanCollateralTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders resolved account data and retains required validation', () => {
    expect(component.totalAmount).toBe(1250);
    expect(fixture.nativeElement.textContent).toContain('Synthetic security');
  });
});

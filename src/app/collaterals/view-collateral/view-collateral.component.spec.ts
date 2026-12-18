import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewCollateralComponent } from './view-collateral.component';

describe('ViewCollateralComponent', () => {
  let component: ViewCollateralComponent;
  let fixture: ComponentFixture<ViewCollateralComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [ViewCollateralComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              clientCollateralData: {
                id: 1,
                name: 'Synthetic collateral',
                clientId: 46,
                quantity: 2,
                total: 1000,
                totalCollateral: 800,
              },
            }),
            snapshot: { params: { clientId: '46', loanId: '74' } },
            parent: { snapshot: { params: { recurringDepositAccountId: '79' } } },
          },
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewCollateralComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('displays the resolved record', () => {
    expect(fixture.nativeElement.textContent).toContain('Synthetic collateral');
  });
});

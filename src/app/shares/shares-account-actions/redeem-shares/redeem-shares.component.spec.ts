import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RedeemSharesComponent } from './redeem-shares.component';

describe('RedeemSharesComponent', () => {
  let component: RedeemSharesComponent;
  let fixture: ComponentFixture<RedeemSharesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [RedeemSharesComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              shareAccountActionData: { id: 5, currentMarketPrice: 25, purchasedShares: [], currency: { code: 'NGN' } },
            }),
            parent: { snapshot: { params: { shareAccountId: '5' } } },
          },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RedeemSharesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders the resolved share-account action', () => {
    expect(component.redeemSharesForm.get('unitPrice').value).toBe(25);
    expect(component.redeemSharesForm.valid).toBe(false);
  });
});

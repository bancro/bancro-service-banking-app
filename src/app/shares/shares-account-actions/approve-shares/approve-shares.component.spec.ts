import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ApproveSharesComponent } from './approve-shares.component';

describe('ApproveSharesComponent', () => {
  let component: ApproveSharesComponent;
  let fixture: ComponentFixture<ApproveSharesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [ApproveSharesComponent],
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
    fixture = TestBed.createComponent(ApproveSharesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders the resolved share-account action', () => {
    expect(component.dataSource.data).toEqual([]);
    expect(component.accountId).toBe('5');
  });
});

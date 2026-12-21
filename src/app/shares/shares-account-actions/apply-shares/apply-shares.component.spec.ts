import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplySharesComponent } from './apply-shares.component';

describe('ApplySharesComponent', () => {
  let component: ApplySharesComponent;
  let fixture: ComponentFixture<ApplySharesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [ApplySharesComponent],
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
    fixture = TestBed.createComponent(ApplySharesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders the resolved share-account action', () => {
    expect(component.applySharesForm.get('unitPrice').value).toBe(25);
    expect(component.applySharesForm.valid).toBe(false);
  });
});

import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';

import { CloseSavingsAccountComponent } from './close-savings-account.component';

describe('CloseSavingsAccountComponent', () => {
  let component: CloseSavingsAccountComponent;
  let fixture: ComponentFixture<CloseSavingsAccountComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [CloseSavingsAccountComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({ savingsAccountActionData: [{ paymentTypeOptions: [] }, { summary: { accountBalance: 0 } }] }),
            snapshot: { params: { savingAccountId: '1' } },
          },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CloseSavingsAccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

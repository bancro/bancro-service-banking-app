import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientPayChargesComponent } from './client-pay-charges.component';

describe('ClientPayChargesComponent', () => {
  let component: ClientPayChargesComponent;
  let fixture: ComponentFixture<ClientPayChargesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [ClientPayChargesComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({ transactionData: { id: 2, clientId: 46, amount: 1250.5 } }),
            snapshot: { data: { transactionData: { id: 2, clientId: 46, amount: 1250.5 } } },
            parent: { snapshot: { params: { clientId: '46' } }, parent: { snapshot: { params: { clientId: '46' } } } },
          },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ClientPayChargesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders resolved customer data', () => {
    expect(component.transactionForm.get('amount').value).toBe(1250.5);
  });
});

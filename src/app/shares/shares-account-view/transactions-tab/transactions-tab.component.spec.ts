import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { SettingsService } from 'app/settings/settings.service';
import { TransactionsTabComponent } from './transactions-tab.component';

describe('TransactionsTabComponent resolved account tab', () => {
  let fixture: ComponentFixture<TransactionsTabComponent>;
  let model: any;
  let route: any;
  beforeEach(async () => {
    model = {
      id: 42,
      currency: { code: 'NGN' },
      purchasedShares: [
        {
          id: 1,
          purchasedDate: [2026, 12, 7],
          type: { value: 'Purchased' },
          status: { value: 'Approved' },
          numberOfShares: 10,
          purchasedPrice: 100,
          chargeAmount: 25,
          amount: 1025,
        },
      ],
    };
    route = { parent: { data: of({ sharesAccountData: model }) } };
    await TestBed.configureTestingModule({
      declarations: [TransactionsTabComponent],
      providers: [
        { provide: ActivatedRoute, useValue: route },
        { provide: SettingsService, useValue: { language: { code: 'en' }, decimals: 2, dateFormat: 'dd MMMM yyyy' } },
      ],
    }).compileComponents();
  });
  function render() {
    fixture = TestBed.createComponent(TransactionsTabComponent);
    fixture.detectChanges();
  }
  it('renders populated data supplied by the parent account route', () => {
    render();
    expect(fixture.nativeElement.textContent).toContain('1,025.00');
  });
  it('renders an empty account section without a route or data error', () => {
    model.purchasedShares = [];
    route.parent.data = of({ sharesAccountData: model });
    render();
    expect(fixture.nativeElement.querySelectorAll('tr.mat-row').length).toBe(0);
  });
  it('renders zero received amounts without losing the value', () => {
    model.purchasedShares[0].amount = 0;
    render();
    const cell: HTMLElement = fixture.nativeElement.querySelector('.mat-column-amountRecievedOrReturned');
    expect(cell.textContent).toContain('Amount Recieved/Returned');
    const cells = fixture.nativeElement.querySelectorAll('td.mat-column-amountRecievedOrReturned');
    expect(cells[0].textContent).toContain('0.00');
  });
});

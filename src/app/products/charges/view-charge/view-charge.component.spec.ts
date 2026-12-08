import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { AuthenticationService } from '../../../core/authentication/authentication.service';
import { SharedModule } from '../../../shared/shared.module';
import { ProductsService } from '../../products.service';
import { ViewChargeComponent } from './view-charge.component';

describe('Native charge detail', () => {
  let fixture: ComponentFixture<ViewChargeComponent>;
  let products: any;
  let dialog: any;
  const charge = {
    id: 1,
    name: 'Deposit Fees',
    amount: 50,
    active: true,
    penalty: false,
    currency: { code: 'NGN', name: 'Nigerian Naira' },
    chargeTimeType: { id: 9, value: 'Monthly fee' },
    chargeAppliesTo: { value: 'Savings' },
    chargeCalculationType: { value: 'Flat' },
    chargePaymentMode: { value: 'Regular' },
    feeFrequency: { value: 'Months' },
    feeInterval: 1,
    taxGroup: { name: 'Test tax' },
    incomeOrLiabilityAccount: { name: 'Fee income', glCode: '4001' },
  };
  beforeEach(waitForAsync(() => {
    products = { deleteCharge: jasmine.createSpy('deleteCharge') };
    dialog = { open: jasmine.createSpy('open').and.returnValue({ afterClosed: () => of(undefined) }) };
    TestBed.configureTestingModule({
      declarations: [ViewChargeComponent],
      imports: [SharedModule],
      providers: [
        { provide: ActivatedRoute, useValue: { data: of({ charge }) } },
        {
          provide: AuthenticationService,
          useValue: { getCredentials: () => ({ permissions: ['UPDATE_CHARGE', 'DELETE_CHARGE'] }) },
        },
        { provide: ProductsService, useValue: products },
        { provide: MatDialog, useValue: dialog },
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));
  beforeEach(() => {
    fixture = TestBed.createComponent(ViewChargeComponent);
    fixture.detectChanges();
  });

  it('retains optional collection, GL and tax details with native icon actions', () => {
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('mat-card, button[mat-raised-button]')).toBeNull();
    expect(page.querySelector('.charge-details').textContent).toContain('Fee income (4001)');
    expect(page.textContent).toContain('Test tax');
    expect(page.textContent).toContain('Months');
    expect(
      Array.from(page.querySelectorAll('button, a')).every((b) => !!b.querySelector('mifosx-bancro-icon svg use')),
    ).toBe(true);
  });

  it('does not delete when the confirmation dialog is dismissed', () => {
    fixture.componentInstance.deleteCharge();
    expect(dialog.open).toHaveBeenCalled();
    expect(products.deleteCharge).not.toHaveBeenCalled();
  });
  it('shows recurring month/day, interval and caps in saved charge details', () => {
    fixture.componentInstance.chargeData = {
      ...charge,
      chargeTimeType: { id: 7, value: 'Monthly Fee' },
      feeOnMonthDay: [2, 29],
      feeInterval: 2,
      minCap: 5,
      maxCap: 50,
    };
    fixture.detectChanges();
    const page = fixture.nativeElement.textContent;
    expect(page).toContain('29 February');
    expect(page).toContain('2 month(s)');
    expect(page).toContain('Minimum charge cap');
    expect(page).toContain('Maximum charge cap');
  });
});

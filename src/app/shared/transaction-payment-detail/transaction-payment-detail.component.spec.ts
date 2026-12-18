import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedModule } from '../shared.module';
import { TransactionPaymentDetailComponent } from './transaction-payment-detail.component';
describe('TransactionPaymentDetailComponent', () => {
  let component: TransactionPaymentDetailComponent;
  let fixture: ComponentFixture<TransactionPaymentDetailComponent>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule],

      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
    fixture = TestBed.createComponent(TransactionPaymentDetailComponent);
    component = fixture.componentInstance;
    component.paymentDetailData = {
      paymentType: { id: 1, name: 'Synthetic transfer', isSystemDefined: false },
      accountNumber: 'TEST-001',
      checkNumber: '',
      routingCode: '',
      receiptNumber: 'RECEIPT-001',
      bankNumber: '',
    };
    fixture.detectChanges();
  });
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders the supplied payment and receipt without empty cheque fields', () => {
    expect(fixture.nativeElement.textContent).toContain('Synthetic transfer');
    expect(fixture.nativeElement.textContent).toContain('RECEIPT-001');
    expect(fixture.nativeElement.textContent).not.toContain('Cheque Number');
  });
  it('renders account details as text', () => {
    component.paymentDetailData.accountNumber = '<b>TEST</b>';
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('<b>TEST</b>');
    expect(fixture.nativeElement.querySelector('b')).toBeNull();
  });
});

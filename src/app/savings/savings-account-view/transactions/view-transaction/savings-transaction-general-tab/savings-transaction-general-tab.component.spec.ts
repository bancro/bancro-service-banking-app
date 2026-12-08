import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SettingsService } from 'app/settings/settings.service';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { DirectivesModule } from 'app/directives/directives.module';
import { SharedModule } from 'app/shared/shared.module';
import { SavingsTransactionGeneralTabComponent } from './savings-transaction-general-tab.component';

describe('Savings transaction currency display', () => {
  let fixture: ComponentFixture<SavingsTransactionGeneralTabComponent>;
  let transaction: any;
  beforeEach(async () => {
    transaction = {
      id: 1,
      transactionType: { id: 1, value: 'Deposit' },
      currency: { code: 'NGN', name: 'Nigerian Naira' },
      amount: 1000,
      date: [2026, 12, 3],
      note: 'Synthetic currency check',
    };
    await TestBed.configureTestingModule({
      declarations: [SavingsTransactionGeneralTabComponent],
      imports: [SharedModule, DirectivesModule],
      providers: [
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: [] as string[] }) } },
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({ savingsAccountTransaction: transaction }),
            parent: { snapshot: { params: { savingAccountId: '63' } } },
          },
        },
        { provide: SettingsService, useValue: { language: { code: 'en' }, decimals: 2, dateFormat: 'dd MMMM yyyy' } },
      ],
    }).compileComponents();
  });
  function render() {
    fixture = TestBed.createComponent(SavingsTransactionGeneralTabComponent);
    fixture.detectChanges();
    return fixture.nativeElement.textContent;
  }
  it('shows NGN without an incorrect dollar symbol', () => {
    const text = render();
    expect(text).toContain('NGN');
    expect(text).toContain('1,000.00');
    expect(text).not.toContain('$');
  });
  it('uses the actual currency for another account', () => {
    transaction.currency = { code: 'GBP', name: 'Pound sterling' };
    const text = render();
    expect(text).toContain('GBP');
    expect(text).not.toContain('$');
  });
  it('renders a zero amount without replacing it', () => {
    transaction.amount = 0;
    expect(render()).toContain('0.00');
  });
});

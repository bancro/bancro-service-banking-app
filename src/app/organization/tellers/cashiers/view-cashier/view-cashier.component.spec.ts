import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { ViewCashierComponent } from './view-cashier.component';
import { template, assignment } from '../cashier-test-data';
describe('ViewCashierComponent native route', () => {
  let fixture: ComponentFixture<ViewCashierComponent>;
  let permissions: string[];
  beforeEach(async () => {
    permissions = ['ALL_FUNCTIONS'];
    await TestBed.configureTestingModule({
      declarations: [ViewCashierComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              cashierTemplate: template,
              cashier: assignment,
              cashiersData: { ...template, cashiers: [assignment] },
            }),
          },
        },
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions }) } },
        { provide: SettingsService, useValue: { language: { code: 'en' }, decimals: 2, dateFormat: 'dd MMMM yyyy' } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(ViewCashierComponent);
    fixture.detectChanges();
  });
  it('renders the resolved teller and native workspace', () => {
    expect(fixture.componentInstance.loaded).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Local QA Teller');
    expect(fixture.nativeElement.querySelector('mat-form-field')).toBeNull();
  });
  it('renders the correct route content', () => {
    expect(fixture.componentInstance.mode).toBe('view');
    expect(fixture.nativeElement.textContent).toContain('Assignment details');
  });
  it('links cashier history and permitted cash operations from the profile', () => {
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Transaction history');
    expect(text).toContain('Allocate cash');
    expect(text).toContain('Settle cash');
    permissions = ['READ_TELLER'];
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Transaction history');
    expect(fixture.nativeElement.textContent).not.toContain('Allocate cash');
    expect(fixture.nativeElement.textContent).not.toContain('Settle cash');
  });
});

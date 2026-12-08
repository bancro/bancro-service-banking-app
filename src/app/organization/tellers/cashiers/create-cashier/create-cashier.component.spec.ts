import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { CreateCashierComponent } from './create-cashier.component';
import { template, assignment } from '../cashier-test-data';
describe('CreateCashierComponent native route', () => {
  let fixture: ComponentFixture<CreateCashierComponent>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CreateCashierComponent],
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
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: ['ALL_FUNCTIONS'] }) } },
        { provide: SettingsService, useValue: { language: { code: 'en' }, decimals: 2, dateFormat: 'dd MMMM yyyy' } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(CreateCashierComponent);
    fixture.detectChanges();
  });
  it('renders the resolved teller and native workspace', () => {
    expect(fixture.componentInstance.loaded).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Local QA Teller');
    expect(fixture.nativeElement.querySelector('mat-form-field')).toBeNull();
  });
  it('renders the correct route content', () => {
    expect(fixture.componentInstance.mode).toBe('create');
    expect(fixture.nativeElement.textContent).toContain('Assignment details');
  });
});

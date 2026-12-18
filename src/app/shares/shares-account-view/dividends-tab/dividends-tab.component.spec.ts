import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { SettingsService } from 'app/settings/settings.service';
import { DividendsTabComponent } from './dividends-tab.component';

describe('DividendsTabComponent resolved account tab', () => {
  let fixture: ComponentFixture<DividendsTabComponent>;
  let model: any;
  let route: any;
  beforeEach(async () => {
    model = {
      currency: { code: 'NGN' },
      dividends: [
        { postedDate: [2026, 12, 7], amount: 75, savingsTransactionId: 91, status: { value: 'Reviewed dividend' } },
      ],
    };
    route = { parent: { data: of({ sharesAccountData: model }) } };
    await TestBed.configureTestingModule({
      declarations: [DividendsTabComponent],
      providers: [
        { provide: ActivatedRoute, useValue: route },
        { provide: SettingsService, useValue: { language: { code: 'en' }, decimals: 2, dateFormat: 'dd MMMM yyyy' } },
      ],
    }).compileComponents();
  });
  function render() {
    fixture = TestBed.createComponent(DividendsTabComponent);
    fixture.detectChanges();
  }
  it('renders populated data supplied by the parent account route', () => {
    render();
    expect(fixture.nativeElement.textContent).toContain('Reviewed dividend');
  });
  it('renders an empty account section without a route or data error', () => {
    model.dividends = [];
    route.parent.data = of({ sharesAccountData: model });
    render();
    expect(fixture.nativeElement.querySelectorAll('tr.mat-row').length).toBe(0);
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { SettingsService } from 'app/settings/settings.service';
import { ChargesTabComponent } from './charges-tab.component';

describe('ChargesTabComponent resolved account tab', () => {
  let fixture: ComponentFixture<ChargesTabComponent>;
  let model: any;
  let route: any;
  beforeEach(async () => {
    model = {
      charges: [
        {
          id: 1,
          isActive: true,
          name: 'Reviewed charge',
          penalty: false,
          chargeTimeType: { value: 'Activation' },
          chargeCalculationType: { value: 'Flat' },
          currency: { code: 'NGN' },
          amount: 25,
          amountPaid: 0,
          amountWaived: 0,
          amountOutstanding: 25,
        },
      ],
    };
    route = { parent: { data: of({ sharesAccountData: model }) } };
    await TestBed.configureTestingModule({
      declarations: [ChargesTabComponent],
      providers: [
        { provide: ActivatedRoute, useValue: route },
        { provide: SettingsService, useValue: { language: { code: 'en' }, decimals: 2, dateFormat: 'dd MMMM yyyy' } },
      ],
    }).compileComponents();
  });
  function render() {
    fixture = TestBed.createComponent(ChargesTabComponent);
    fixture.detectChanges();
  }
  it('renders populated data supplied by the parent account route', () => {
    render();
    expect(fixture.nativeElement.textContent).toContain('Reviewed charge');
  });
  it('renders an empty account section without a route or data error', () => {
    model.charges = [];
    route.parent.data = of({ sharesAccountData: model });
    render();
    expect(fixture.nativeElement.querySelectorAll('tr.mat-row').length).toBe(0);
  });
});

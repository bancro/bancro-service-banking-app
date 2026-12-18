import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { SettingsService } from 'app/settings/settings.service';
import { LoanDelinquencyTagsTabComponent } from './loan-delinquency-tags-tab.component';

describe('LoanDelinquencyTagsTabComponent resolved account tab', () => {
  let fixture: ComponentFixture<LoanDelinquencyTagsTabComponent>;
  let model: any;
  let route: any;
  beforeEach(async () => {
    model = [
      {
        delinquencyRange: { classification: 'Reviewed arrears', minimumAgeDays: 1, maximumAgeDays: 30 },
        addedOnDate: [2026, 12, 7],
      },
    ];
    route = { parent: { data: of({ loanDelinquencyTagsData: model }) } };
    await TestBed.configureTestingModule({
      declarations: [LoanDelinquencyTagsTabComponent],
      providers: [
        { provide: ActivatedRoute, useValue: route },
        { provide: SettingsService, useValue: { language: { code: 'en' }, decimals: 2, dateFormat: 'dd MMMM yyyy' } },
      ],
    }).compileComponents();
  });
  function render() {
    fixture = TestBed.createComponent(LoanDelinquencyTagsTabComponent);
    fixture.detectChanges();
  }
  it('renders populated data supplied by the parent account route', () => {
    render();
    expect(fixture.nativeElement.textContent).toContain('Reviewed arrears');
  });
  it('renders an empty account section without a route or data error', () => {
    model = [];
    route.parent.data = of({ loanDelinquencyTagsData: model });
    render();
    expect(fixture.nativeElement.querySelectorAll('tr.mat-row').length).toBe(0);
  });
});

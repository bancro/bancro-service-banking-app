import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GeneralTabComponent } from './general-tab.component';

describe('GeneralTabComponent', () => {
  let component: GeneralTabComponent;
  let fixture: ComponentFixture<GeneralTabComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              groupAccountsData: { savingsAccounts: [], loanAccounts: [] },
              groupSummary: [{ unavailable: true }],
              glimData: [],
              gsimData: [],
            }),
            parent: { data: of({ groupViewData: { clientMembers: [] } }) },
            snapshot: { params: {} },
          },
        },
      ],
      declarations: [GeneralTabComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GeneralTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders resolved administration data and handles empty records', () => {
    expect(fixture.nativeElement.textContent).toContain('Summary counts are unavailable');
    component.toggleLoanAccountsOverview();
    expect(component.showClosedLoanAccounts).toBe(true);
  });
});

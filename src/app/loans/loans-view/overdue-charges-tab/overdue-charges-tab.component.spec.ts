import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { OverdueChargesTabComponent } from './overdue-charges-tab.component';

describe('OverdueChargesTabComponent', () => {
  let component: OverdueChargesTabComponent;
  let fixture: ComponentFixture<OverdueChargesTabComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [OverdueChargesTabComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            parent: {
              data: of({ loanDetailsData: { id: 74, overdueCharges: [] } }),
              parent: {
                snapshot: {
                  paramMap: convertToParamMap({ clientId: '46' }),
                  data: { loanDetailsData: { id: 74, overdueCharges: [] } },
                },
              },
            },
          },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OverdueChargesTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders resolved account data', () => {
    expect(component.dataSource.data).toEqual([]);
  });
});

import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RescheduleLoanTabComponent } from './reschedule-loan-tab.component';

describe('RescheduleLoanTabComponent', () => {
  let component: RescheduleLoanTabComponent;
  let fixture: ComponentFixture<RescheduleLoanTabComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [RescheduleLoanTabComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            parent: {
              data: of({ loanRescheduleData: [] }),
              parent: {
                snapshot: { paramMap: convertToParamMap({ clientId: '46' }), data: { loanRescheduleData: [] } },
              },
            },
          },
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RescheduleLoanTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders resolved account data', () => {
    expect(component.loanRescheduleData).toEqual([]);
  });
});

import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CenterAttendanceComponent } from './center-attendance.component';

describe('CenterAttendanceComponent', () => {
  let component: CenterAttendanceComponent;
  let fixture: ComponentFixture<CenterAttendanceComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              centersActionData: {
                id: 15,
                clients: [],
                collectionMeetingCalendar: { id: 1, recurringDates: [], nextTenRecurringDates: [] },
              },
            }),
            parent: { data: of({ groupViewData: { clientMembers: [] } }) },
            snapshot: { params: {} },
          },
        },
      ],
      declarations: [CenterAttendanceComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CenterAttendanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders resolved administration data and handles empty records', () => {
    expect(component.meetingDates).toEqual([]);
    expect(component.dataSource).toEqual([]);
  });
});

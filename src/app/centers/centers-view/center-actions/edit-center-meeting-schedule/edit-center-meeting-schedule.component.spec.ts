import { SharedModule } from 'app/shared/shared.module';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditCenterMeetingScheduleComponent } from './edit-center-meeting-schedule.component';

describe('EditCenterMeetingScheduleComponent', () => {
  let component: EditCenterMeetingScheduleComponent;
  let fixture: ComponentFixture<EditCenterMeetingScheduleComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [EditCenterMeetingScheduleComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            parent: { snapshot: { params: { centerId: '7' } } },
            snapshot: { queryParams: { calendarId: '3' } },
            data: of({
              centersActionData: {
                id: 3,
                frequencyOptions: [{ id: 2, value: 'Weekly' }],
                repeatsOnDayOptions: [{ id: 1, value: 'Monday' }],
                frequency: { id: 2 },
                repeatsOnDay: { id: 1 },
                interval: 1,
                startDate: [2026, 12, 1],
                nextTenRecurringDates: [[2027, 1, 1]],
              },
            }),
          },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditCenterMeetingScheduleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component.centerId).toBe('7');
    expect(fixture.nativeElement.querySelector('form')).toBeTruthy();
  });
});

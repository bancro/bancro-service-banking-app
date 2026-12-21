import { SharedModule } from 'app/shared/shared.module';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AttachGroupMeetingComponent } from './attach-group-meeting.component';

describe('AttachGroupMeetingComponent', () => {
  let component: AttachGroupMeetingComponent;
  let fixture: ComponentFixture<AttachGroupMeetingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [AttachGroupMeetingComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            parent: { snapshot: { params: { groupId: '7' } } },
            snapshot: { queryParams: { calendarId: '3' } },
            data: of({
              groupActionData: {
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
    fixture = TestBed.createComponent(AttachGroupMeetingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component.groupId).toBe('7');
    expect(fixture.nativeElement.querySelector('form')).toBeTruthy();
  });
});

import { SharedModule } from 'app/shared/shared.module';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { GroupsService } from 'app/groups/groups.service';
import { GroupAttendanceComponent } from './group-attendance.component';

describe('GroupAttendanceComponent', () => {
  let component: GroupAttendanceComponent;
  let fixture: ComponentFixture<GroupAttendanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [GroupAttendanceComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              groupActionData: {
                id: 7,
                clientMembers: [{ id: 23, displayName: 'Synthetic member' }],
                collectionMeetingCalendar: {
                  id: 3,
                  recurringDates: [[2020, 1, 1]],
                  nextTenRecurringDates: [[2027, 1, 1]],
                },
              },
            }),
          },
        },
        {
          provide: GroupsService,
          useValue: { getMeetingsTemplate: () => of({ attendanceTypeOptions: [{ id: 1, value: 'Present' }] }) },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(GroupAttendanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders the resolved administration data', () => {
    expect(component.dataSource).toEqual([{ clientId: 23, attendanceType: 1 }]);
    expect(fixture.nativeElement.textContent).toContain('Synthetic member');
  });
});

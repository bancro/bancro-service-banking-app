import { SharedModule } from 'app/shared/shared.module';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { GroupAssignStaffComponent } from './group-assign-staff.component';

describe('GroupAssignStaffComponent', () => {
  let component: GroupAssignStaffComponent;
  let fixture: ComponentFixture<GroupAssignStaffComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [GroupAssignStaffComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({ groupActionData: { id: 7, staffOptions: [{ id: 4, displayName: 'Synthetic officer' }] } }),
          },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(GroupAssignStaffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders the resolved administration data', () => {
    expect(component.staffData[0].displayName).toBe('Synthetic officer');
    expect(fixture.nativeElement.querySelector('[formControlName=staffId]')).toBeTruthy();
  });
});

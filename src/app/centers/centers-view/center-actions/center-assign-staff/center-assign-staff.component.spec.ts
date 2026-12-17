import { SharedModule } from 'app/shared/shared.module';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { CenterAssignStaffComponent } from './center-assign-staff.component';

describe('CenterAssignStaffComponent', () => {
  let component: CenterAssignStaffComponent;
  let fixture: ComponentFixture<CenterAssignStaffComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [CenterAssignStaffComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({ centersActionData: { id: 15, staffOptions: [{ id: 4, displayName: 'Synthetic officer' }] } }),
          },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(CenterAssignStaffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders the resolved administration data', () => {
    expect(component.staffData[0].displayName).toBe('Synthetic officer');
    expect(fixture.nativeElement.querySelector('[formControlName=staffId]')).toBeTruthy();
  });
});

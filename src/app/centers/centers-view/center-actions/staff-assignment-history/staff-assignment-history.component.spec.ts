import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { StaffAssignmentHistoryComponent } from './staff-assignment-history.component';

describe('StaffAssignmentHistoryComponent', () => {
  let component: StaffAssignmentHistoryComponent;
  let fixture: ComponentFixture<StaffAssignmentHistoryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [StaffAssignmentHistoryComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({ centersActionData: { id: 15 } }),
            snapshot: { data: { centersActionData: { id: 15 } } },
            parent: { snapshot: { params: { clientId: '46' } }, parent: { snapshot: { params: { clientId: '46' } } } },
          },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StaffAssignmentHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders resolved customer data', () => {
    expect(component.dataObject.formData.R_centerid).toBe(15);
  });
});

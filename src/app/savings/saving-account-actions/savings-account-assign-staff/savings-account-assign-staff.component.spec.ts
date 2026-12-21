import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SavingsAccountAssignStaffComponent } from './savings-account-assign-staff.component';

describe('SavingsAccountAssignStaffComponent', () => {
  let component: SavingsAccountAssignStaffComponent;
  let fixture: ComponentFixture<SavingsAccountAssignStaffComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              savingsAccountActionData: { fieldOfficerOptions: [{ id: 4, displayName: 'Synthetic officer' }] },
            }),
            snapshot: { params: { loanId: 74, savingAccountId: 74 } },
          },
        },
      ],
      declarations: [SavingsAccountAssignStaffComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SavingsAccountAssignStaffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders resolved account data and retains required validation', () => {
    expect(component.fieldOfficerData.length).toBe(1);
    expect(component.savingsAssignStaffForm.get('assignmentDate').hasError('required')).toBe(true);
  });
});

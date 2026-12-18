import { SharedModule } from 'app/shared/shared.module';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { AddRoleComponent } from './add-role.component';

describe('AddRoleComponent', () => {
  let component: AddRoleComponent;
  let fixture: ComponentFixture<AddRoleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [AddRoleComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              groupAndTemplateData: {
                id: 7,
                activeClientMembers: [{ id: 23, displayName: 'Synthetic member' }],
                availableRoles: [{ id: 2, name: 'Chairperson' }],
              },
            }),
          },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(AddRoleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders the resolved administration data', () => {
    expect(component.clientMemberData[0].id).toBe(23);
    expect(component.groupsAddRoleForm.valid).toBe(false);
  });
});

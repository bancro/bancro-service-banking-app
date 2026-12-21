import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditFamilyMemberComponent } from './edit-family-member.component';

describe('EditFamilyMemberComponent', () => {
  let component: EditFamilyMemberComponent;
  let fixture: ComponentFixture<EditFamilyMemberComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [EditFamilyMemberComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              clientTemplate: {
                familyMemberOptions: {
                  relationshipIdOptions: [],
                  genderIdOptions: [],
                  professionIdOptions: [],
                  maritalStatusIdOptions: [],
                },
              },
              editFamilyMember: {
                firstName: 'Synthetic',
                lastName: 'Member',
                age: 30,
                dateOfBirth: new Date(1996, 0, 1),
                relationshipId: 1,
                genderId: 1,
              },
            }),
            snapshot: {
              data: {
                clientTemplate: {
                  familyMemberOptions: {
                    relationshipIdOptions: [],
                    genderIdOptions: [],
                    professionIdOptions: [],
                    maritalStatusIdOptions: [],
                  },
                },
                editFamilyMember: {
                  firstName: 'Synthetic',
                  lastName: 'Member',
                  age: 30,
                  dateOfBirth: new Date(1996, 0, 1),
                  relationshipId: 1,
                  genderId: 1,
                },
              },
            },
            parent: { snapshot: { params: { clientId: '46' } }, parent: { snapshot: { params: { clientId: '46' } } } },
          },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditFamilyMemberComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders resolved customer data', () => {
    expect(component.editFamilyMemberForm.get('firstName').value).toBe('Synthetic');
  });
});

import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddFamilyMemberComponent } from './add-family-member.component';

describe('AddFamilyMemberComponent', () => {
  let component: AddFamilyMemberComponent;
  let fixture: ComponentFixture<AddFamilyMemberComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [AddFamilyMemberComponent],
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
              },
            },
            parent: { snapshot: { params: { clientId: '46' } }, parent: { snapshot: { params: { clientId: '46' } } } },
          },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddFamilyMemberComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders resolved customer data', () => {
    expect(component.clientId).toBe('46');
    expect(component.addFamilyMemberForm.valid).toBe(false);
  });
});

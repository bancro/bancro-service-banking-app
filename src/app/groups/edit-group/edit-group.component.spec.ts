import { SharedModule } from 'app/shared/shared.module';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { EditGroupComponent } from './edit-group.component';

describe('EditGroupComponent', () => {
  let component: EditGroupComponent;
  let fixture: ComponentFixture<EditGroupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [EditGroupComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              groupAndTemplateData: { id: 7, name: 'Synthetic pending group', active: false, staffOptions: [] },
              groupViewData: { timeline: { submittedOnDate: [2026, 12, 1] } },
            }),
          },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(EditGroupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders the resolved administration data', () => {
    expect(component.editGroupForm.get('name').value).toBe('Synthetic pending group');
    expect(component.editGroupForm.contains('activationDate')).toBe(false);
  });
});

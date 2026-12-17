import { SharedModule } from 'app/shared/shared.module';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { GroupsViewComponent } from './groups-view.component';

describe('GroupsViewComponent', () => {
  let component: GroupsViewComponent;
  let fixture: ComponentFixture<GroupsViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [GroupsViewComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              groupViewData: {
                id: 7,
                name: 'Synthetic pending group',
                accountNo: '000000007',
                officeName: 'Head Office',
                active: false,
                status: { value: 'Pending' },
              },
              groupDatatables: [],
            }),
          },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(GroupsViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders the resolved administration data', () => {
    expect(fixture.nativeElement.textContent).toContain('Synthetic pending group');
    expect(fixture.nativeElement.textContent).toContain('Pending');
  });
});

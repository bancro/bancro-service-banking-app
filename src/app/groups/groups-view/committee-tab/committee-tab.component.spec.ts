import { SharedModule } from 'app/shared/shared.module';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { CommitteeTabComponent } from './committee-tab.component';

describe('CommitteeTabComponent', () => {
  let component: CommitteeTabComponent;
  let fixture: ComponentFixture<CommitteeTabComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [CommitteeTabComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            parent: {
              data: of({
                groupViewData: {
                  id: 7,
                  status: { value: 'Active' },
                  groupRoles: [
                    { id: 1, clientId: 23, clientName: 'Synthetic member', role: { id: 2, name: 'Chairperson' } },
                  ],
                },
              }),
            },
          },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(CommitteeTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders the resolved administration data', () => {
    expect(fixture.nativeElement.textContent).toContain('Synthetic member');
  });
});

import { SharedModule } from 'app/shared/shared.module';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { CentersViewComponent } from './centers-view.component';

describe('CentersViewComponent', () => {
  let component: CentersViewComponent;
  let fixture: ComponentFixture<CentersViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [CentersViewComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              centerViewData: {
                id: 15,
                name: 'Synthetic pending center',
                accountNo: '000000015',
                officeName: 'Head Office',
                active: false,
                status: { value: 'Pending' },
              },
              centerDatatables: [],
            }),
          },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(CentersViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders the resolved administration data', () => {
    expect(fixture.nativeElement.textContent).toContain('Synthetic pending center');
    expect(component.meetingData).toBe(false);
  });
});

import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewGuarantorsComponent } from './view-guarantors.component';

describe('ViewGuarantorsComponent', () => {
  let component: ViewGuarantorsComponent;
  let fixture: ComponentFixture<ViewGuarantorsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [ViewGuarantorsComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewGuarantorsComponent);
    component = fixture.componentInstance;
    component.dataObject = {
      guarantors: [],
      timeline: {},
      currency: { code: 'NGN', name: 'Nigerian Naira' },
      summary: { totalOverdue: 0 },
    };
    fixture.detectChanges();
  });

  it('renders the supplied loan action template', () => {
    expect(component.guarantorDetails).toEqual([]);
    expect(fixture.nativeElement.textContent).toContain('Nigerian Naira');
  });
});

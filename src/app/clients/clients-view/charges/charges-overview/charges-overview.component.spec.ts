import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ChargesOverviewComponent } from './charges-overview.component';

describe('ChargesOverviewComponent', () => {
  let component: ChargesOverviewComponent;
  let fixture: ComponentFixture<ChargesOverviewComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [ChargesOverviewComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({ clientChargesData: { totalFilteredRecords: 0, pageItems: [] } }),
            snapshot: { data: { clientChargesData: { totalFilteredRecords: 0, pageItems: [] } } },
            parent: { snapshot: { params: { clientId: '46' } }, parent: { snapshot: { params: { clientId: '46' } } } },
          },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChargesOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders resolved customer data', () => {
    expect(component.dataSource.data).toEqual([]);
  });
});

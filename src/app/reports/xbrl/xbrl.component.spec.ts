import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { XBRLComponent } from './xbrl.component';

describe('XBRLComponent', () => {
  let component: XBRLComponent;
  let fixture: ComponentFixture<XBRLComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              mixtaxonomy: [],
              mixmapping: { config: '{}' },
              glAccounts: [{ id: 1, name: 'Synthetic cash', glCode: '1001' }],
            }),
            parent: { data: of({ groupViewData: { clientMembers: [] } }) },
            snapshot: { params: {} },
          },
        },
      ],
      declarations: [XBRLComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(XBRLComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders resolved administration data and handles empty records', () => {
    expect(component.applyFilter('1001').map((account: any) => account.id)).toEqual([1]);
    expect(component.dataSource.data).toEqual([]);
  });
});

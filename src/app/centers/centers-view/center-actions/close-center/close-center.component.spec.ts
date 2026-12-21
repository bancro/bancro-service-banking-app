import { SharedModule } from 'app/shared/shared.module';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CloseCenterComponent } from './close-center.component';

describe('CloseCenterComponent', () => {
  let component: CloseCenterComponent;
  let fixture: ComponentFixture<CloseCenterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
      declarations: [CloseCenterComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              params: {},
              data: { centeractionData: { closureReasons: [{ id: 1, name: 'Completed' }] } },
              paramMap: convertToParamMap({}),
              queryParams: {},
            },
            data: of({ centeractionData: { closureReasons: [{ id: 1, name: 'Completed' }] } }),
            params: of({}),
            queryParams: of({}),
            fragment: of(null),
            parent: {
              snapshot: { params: { centerId: '42' }, data: {}, paramMap: convertToParamMap({ centerId: '42' }) },
              parent: null,
            },
          },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CloseCenterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.centerId).toBe('42');
  });
});

import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CloseGroupComponent } from './close-group.component';

describe('CloseGroupComponent', () => {
  let component: CloseGroupComponent;
  let fixture: ComponentFixture<CloseGroupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [CloseGroupComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              params: {},
              data: { groupActionData: { closureReasons: [{ id: 1, name: 'Completed' }] } },
              paramMap: convertToParamMap({}),
              queryParams: {},
            },
            data: of({ groupActionData: { closureReasons: [{ id: 1, name: 'Completed' }] } }),
            params: of({}),
            queryParams: of({}),
            fragment: of(null),
            parent: {
              snapshot: { params: { groupId: '42' }, data: {}, paramMap: convertToParamMap({ groupId: '42' }) },
              parent: null,
            },
          },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CloseGroupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.groupId).toBe('42');
  });
});

import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ActivateGroupComponent } from './activate-group.component';

describe('ActivateGroupComponent', () => {
  let component: ActivateGroupComponent;
  let fixture: ComponentFixture<ActivateGroupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ActivateGroupComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { params: {}, data: {}, paramMap: convertToParamMap({}) },
            data: of({}),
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
    fixture = TestBed.createComponent(ActivateGroupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.groupId).toBe('42');
    expect(fixture.nativeElement.querySelector('form')).toBeTruthy();
  });
});

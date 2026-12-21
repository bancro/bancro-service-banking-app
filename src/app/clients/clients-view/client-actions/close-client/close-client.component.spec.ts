import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CloseClientComponent } from './close-client.component';

describe('CloseClientComponent', () => {
  let component: CloseClientComponent;
  let fixture: ComponentFixture<CloseClientComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [CloseClientComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              params: {},
              data: { clientActionData: { narrations: [{ id: 1, name: 'Requested' }] } },
              paramMap: convertToParamMap({}),
              queryParams: {},
            },
            data: of({ clientActionData: { narrations: [{ id: 1, name: 'Requested' }] } }),
            params: of({}),
            queryParams: of({}),
            fragment: of(null),
            parent: {
              snapshot: { params: { clientId: '42' }, data: {}, paramMap: convertToParamMap({ clientId: '42' }) },
              parent: null,
            },
          },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CloseClientComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.clientId).toBe('42');
  });
});

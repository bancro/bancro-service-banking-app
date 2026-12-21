import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TransferClientComponent } from './transfer-client.component';

describe('TransferClientComponent', () => {
  let component: TransferClientComponent;
  let fixture: ComponentFixture<TransferClientComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TransferClientComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              params: {},
              data: { clientActionData: [{ id: 1, name: 'Head Office' }] },
              paramMap: convertToParamMap({}),
              queryParams: {},
            },
            data: of({ clientActionData: [{ id: 1, name: 'Head Office' }] }),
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
    fixture = TestBed.createComponent(TransferClientComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.clientId).toBe('42');
  });
});

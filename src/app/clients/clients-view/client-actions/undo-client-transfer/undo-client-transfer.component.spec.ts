import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UndoClientTransferComponent } from './undo-client-transfer.component';

describe('UndoClientTransferComponent', () => {
  let component: UndoClientTransferComponent;
  let fixture: ComponentFixture<UndoClientTransferComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [UndoClientTransferComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              params: {},
              data: { clientActionData: '2026-12-01' },
              paramMap: convertToParamMap({}),
              queryParams: {},
            },
            data: of({ clientActionData: '2026-12-01' }),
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
    fixture = TestBed.createComponent(UndoClientTransferComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.clientId).toBe('42');
  });
});

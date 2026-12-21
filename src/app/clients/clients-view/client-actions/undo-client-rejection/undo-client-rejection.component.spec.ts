import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UndoClientRejectionComponent } from './undo-client-rejection.component';

describe('UndoClientRejectionComponent', () => {
  let component: UndoClientRejectionComponent;
  let fixture: ComponentFixture<UndoClientRejectionComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [UndoClientRejectionComponent],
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
              snapshot: { params: { clientId: '42' }, data: {}, paramMap: convertToParamMap({ clientId: '42' }) },
              parent: null,
            },
          },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UndoClientRejectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.clientId).toBe('42');
    expect(fixture.nativeElement.querySelector('form')).toBeTruthy();
  });
});

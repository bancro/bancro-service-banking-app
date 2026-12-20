import { SharedModule } from 'app/shared/shared.module';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SavingsDocumentsTabComponent } from './savings-documents-tab.component';

describe('SavingsDocumentsTabComponent', () => {
  let component: SavingsDocumentsTabComponent;
  let fixture: ComponentFixture<SavingsDocumentsTabComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SharedModule],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
      declarations: [SavingsDocumentsTabComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { params: {}, data: { savingsDocuments: [] }, paramMap: convertToParamMap({}), queryParams: {} },
            data: of({ savingsDocuments: [] }),
            params: of({}),
            queryParams: of({}),
            fragment: of(null),
            parent: {
              snapshot: {
                params: { savingAccountId: '42' },
                data: {},
                paramMap: convertToParamMap({ savingAccountId: '42' }),
              },
              parent: null,
            },
          },
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SavingsDocumentsTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.entityId).toBe('42');
  });
});

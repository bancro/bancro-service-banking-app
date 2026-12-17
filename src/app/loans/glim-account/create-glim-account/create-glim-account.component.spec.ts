import { LoansModule } from 'app/loans/loans.module';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SettingsService } from 'app/settings/settings.service';
import { ApplicationDraftsService } from 'app/shared/application-drafts/application-drafts.service';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateGlimAccountComponent } from './create-glim-account.component';

describe('CreateGlimAccountComponent', () => {
  let component: CreateGlimAccountComponent;
  let fixture: ComponentFixture<CreateGlimAccountComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoansModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              loansAccountTemplate: {
                groupId: 7,
                group: { id: 7 },
                productOptions: [{ id: 1, name: 'Synthetic product' }],
                charges: [],
              },
              groupsData: { activeClientMembers: [] },
              gsimData: [],
            }),
            snapshot: { params: {}, queryParams: {} },
          },
        },
        {
          provide: SettingsService,
          useValue: { businessDate: new Date(2026, 11, 4), dateFormat: 'dd MMMM yyyy', language: { code: 'en' } },
        },
        { provide: ApplicationDraftsService, useValue: { list: () => of({ pageItems: [], totalFilteredRecords: 0 }) } },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateGlimAccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('initializes real group application steps and scopes drafts to the group', () => {
    expect(component.draftScope).toEqual({ workflow: 'glim', context: 'group', entityId: 7 });
    expect(component.loansAccountDetailsForm.get('productId').hasError('required')).toBe(true);
  });
});

import { SavingsModule } from 'app/savings/savings.module';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SettingsService } from 'app/settings/settings.service';
import { ApplicationDraftsService } from 'app/shared/application-drafts/application-drafts.service';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateGsimAccountComponent } from './create-gsim-account.component';

describe('CreateGsimAccountComponent', () => {
  let component: CreateGsimAccountComponent;
  let fixture: ComponentFixture<CreateGsimAccountComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SavingsModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              savingsAccountTemplate: {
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
    fixture = TestBed.createComponent(CreateGsimAccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('initializes real group application steps and scopes drafts to the group', () => {
    expect(component.draftScope).toEqual({ workflow: 'gsim', context: 'group', entityId: 7 });
    expect(component.savingsAccountDetailsForm.get('productId').hasError('required')).toBe(true);
  });
});

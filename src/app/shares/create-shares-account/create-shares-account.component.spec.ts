import { SharesModule } from 'app/shares/shares.module';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SettingsService } from 'app/settings/settings.service';
import { ApplicationDraftsService } from 'app/shared/application-drafts/application-drafts.service';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateSharesAccountComponent } from './create-shares-account.component';

describe('CreateSharesAccountComponent', () => {
  let component: CreateSharesAccountComponent;
  let fixture: ComponentFixture<CreateSharesAccountComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharesModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              sharesAccountTemplate: {
                clientId: 46,
                productOptions: [{ id: 1, name: 'Synthetic product' }],
                charges: [],
              },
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
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateSharesAccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('initializes actual application steps and scopes drafts to the customer', () => {
    expect(component.draftScope).toEqual({ workflow: 'shares', context: 'client', entityId: 46 });
    expect(component.sharesAccountDetailsForm.get('productId').hasError('required')).toBe(true);
    expect(fixture.nativeElement.querySelector('mifosx-application-drafts')).not.toBeNull();
  });
});

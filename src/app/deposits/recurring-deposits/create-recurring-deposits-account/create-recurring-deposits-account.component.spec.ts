import { RecurringDepositsModule } from 'app/deposits/recurring-deposits/recurring-deposits.module';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SettingsService } from 'app/settings/settings.service';
import { ApplicationDraftsService } from 'app/shared/application-drafts/application-drafts.service';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateRecurringDepositsAccountComponent } from './create-recurring-deposits-account.component';

describe('CreateRecurringDepositsAccountComponent', () => {
  let component: CreateRecurringDepositsAccountComponent;
  let fixture: ComponentFixture<CreateRecurringDepositsAccountComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RecurringDepositsModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              recurringDepositsAccountTemplate: {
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
    fixture = TestBed.createComponent(CreateRecurringDepositsAccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('initializes actual application steps and scopes drafts to the customer', () => {
    expect(component.draftScope).toEqual({ workflow: 'recurring-deposit', context: 'client', entityId: 46 });
    expect(component.recurringDepositAccountDetailsForm.get('productId').hasError('required')).toBe(true);
    expect(fixture.nativeElement.querySelector('mifosx-application-drafts')).not.toBeNull();
  });
});

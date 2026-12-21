import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateStandingInstructionsComponent } from './create-standing-instructions.component';

describe('CreateStandingInstructionsComponent', () => {
  let component: CreateStandingInstructionsComponent;
  let fixture: ComponentFixture<CreateStandingInstructionsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              standingIntructionsTemplate: {
                id: 15,
                name: 'Synthetic standing instruction',
                fromClient: { id: 46, displayName: 'Synthetic customer' },
                toClient: { id: 46, displayName: 'Synthetic customer' },
                fromAccount: { id: 1, accountNo: '0001', productName: 'Savings' },
                toAccount: { id: 2, accountNo: '0002', productName: 'Savings' },
                toOffice: { id: 1, name: 'Head Office' },
                amount: 1250,
                transferType: { id: 1, value: 'Fixed' },
                priority: { id: 1, value: 'Fixed' },
                status: { id: 1, value: 'Fixed' },
                fromAccountType: { id: 1, value: 'Fixed' },
                toAccountType: { id: 1, value: 'Fixed' },
                instructionType: { id: 1, value: 'Fixed' },
                recurrenceType: { id: 1, value: 'Fixed' },
                recurrenceFrequency: { id: 1, value: 'Fixed' },
                recurrenceInterval: 1,
                validFrom: [2026, 12, 1],
                validTill: [2027, 12, 1],
                transactions: { pageItems: [] },
                priorityOptions: [],
                statusOptions: [],
                instructionTypeOptions: [],
                recurrenceTypeOptions: [],
                recurrenceFrequencyOptions: [],
                transferTypeOptions: [],
                fromAccountTypeOptions: [],
                fromAccountOptions: [],
                toOfficeOptions: [],
                toClientOptions: [],
                toAccountTypeOptions: [],
                toAccountOptions: [],
              },
            }),
            snapshot: { params: {}, queryParams: { officeId: 1, accountType: 'fromsavings' } },
            parent: { snapshot: { params: { clientId: 46 } } },
          },
        },
      ],
      declarations: [CreateStandingInstructionsComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateStandingInstructionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders resolved instruction data and preserves form constraints', () => {
    expect(component.createStandingInstructionsForm.get('applicant').value).toBe('Synthetic customer');
    expect(component.createStandingInstructionsForm.invalid).toBe(true);
  });
});

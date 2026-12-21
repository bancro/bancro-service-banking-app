import { SharedModule } from 'app/shared/shared.module';
import { SettingsService } from 'app/settings/settings.service';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientFamilyMemberDialogComponent } from './client-family-member-dialog.component';

describe('ClientFamilyMemberDialogComponent', () => {
  let component: ClientFamilyMemberDialogComponent;
  let fixture: ComponentFixture<ClientFamilyMemberDialogComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      providers: [
        {
          provide: SettingsService,
          useValue: { businessDate: new Date(2026, 11, 4), dateFormat: 'dd MMMM yyyy', language: { code: 'en' } },
        },
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            context: 'Add',
            options: {
              relationshipIdOptions: [],
              genderIdOptions: [],
              professionIdOptions: [],
              maritalStatusIdOptions: [],
            },
          },
        },
      ],
      declarations: [ClientFamilyMemberDialogComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ClientFamilyMemberDialogComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('initializes supplied choices and preserves required-field validation', () => {
    expect(component.familyMemberForm.get('firstName').hasError('required')).toBe(true);
    expect(component.familyMemberForm.get('relationshipId').hasError('required')).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Add Family Member');
  });
});

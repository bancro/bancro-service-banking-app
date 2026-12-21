import { SettingsService } from 'app/settings/settings.service';
import { AccountNumberComponent } from 'app/shared/account-number/account-number.component';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CenterNavigationComponent } from './center-navigation.component';

describe('CenterNavigationComponent', () => {
  let component: CenterNavigationComponent;
  let fixture: ComponentFixture<CenterNavigationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: SettingsService, useValue: { dateFormat: 'dd MMMM yyyy', language: { code: 'en' } } }],
      declarations: [CenterNavigationComponent, AccountNumberComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CenterNavigationComponent);
    component = fixture.componentInstance;
    component.centerData = {
      name: 'QA Center',
      status: { code: 'groupingStatusType.active', value: 'Active' },
      accountNo: 'QA-42',
      activationDate: [2026, 1, 2],
      staffName: 'QA Staff',
      collectionMeetingCalendar: { nextTenRecurringDates: [[2026, 12, 10]], humanReadable: 'Weekly on Thursday' },
    };
    fixture.detectChanges();
  });

  it('renders meeting details from center data without requiring a summary', () => {
    expect(fixture.nativeElement.textContent).toContain('Weekly on Thursday');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('QA Center');
  });
});

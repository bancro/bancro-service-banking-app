import { SettingsService } from 'app/settings/settings.service';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GroupNavigationComponent } from './group-navigation.component';

describe('GroupNavigationComponent', () => {
  let component: GroupNavigationComponent;
  let fixture: ComponentFixture<GroupNavigationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: SettingsService, useValue: { dateFormat: 'dd MMMM yyyy', language: { code: 'en' } } }],
      declarations: [GroupNavigationComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GroupNavigationComponent);
    component = fixture.componentInstance;
    component.groupData = {
      name: 'QA Group',
      status: { code: 'groupingStatusType.active', value: 'Active' },
      accountNo: 'QA-43',
      activationDate: [2026, 1, 2],
      staffName: 'QA Staff',
    };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('QA Group');
  });
});

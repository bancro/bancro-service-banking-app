import { By } from '@angular/platform-browser';
import { AccountSelectComponent } from 'app/shared/account-select/account-select.component';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientAssignStaffComponent } from './client-assign-staff.component';

describe('ClientAssignStaffComponent', () => {
  let component: ClientAssignStaffComponent;
  let fixture: ComponentFixture<ClientAssignStaffComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [ClientAssignStaffComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({ clientActionData: { id: 46, staffOptions: [{ id: 4, displayName: 'Synthetic officer' }] } }),
            snapshot: {
              data: { clientActionData: { id: 46, staffOptions: [{ id: 4, displayName: 'Synthetic officer' }] } },
            },
            parent: { snapshot: { params: { clientId: '46' } }, parent: { snapshot: { params: { clientId: '46' } } } },
          },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ClientAssignStaffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders resolved customer data', () => {
    expect(component.staffData[0].id).toBe(4);
  });
  it('searches staff and retains the selected numeric ID', () => {
    const select = fixture.debugElement.query(By.directive(AccountSelectComponent))
      .componentInstance as AccountSelectComponent;
    select.query = 'officer';
    expect(select.filtered.length).toBe(1);
    select.select(select.filtered[0]);
    expect(component.clientAssignStaffForm.get('staffId').value).toBe(4);
    select.query = 'no such person';
    expect(select.filtered.length).toBe(0);
  });
});

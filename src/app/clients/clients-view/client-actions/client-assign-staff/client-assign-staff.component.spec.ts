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
});

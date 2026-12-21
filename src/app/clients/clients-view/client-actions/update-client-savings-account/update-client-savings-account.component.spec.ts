import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateClientSavingsAccountComponent } from './update-client-savings-account.component';

describe('UpdateClientSavingsAccountComponent', () => {
  let component: UpdateClientSavingsAccountComponent;
  let fixture: ComponentFixture<UpdateClientSavingsAccountComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [UpdateClientSavingsAccountComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            data: of({
              clientActionData: {
                id: 46,
                savingsAccountId: 63,
                savingAccountOptions: [{ id: 63, accountNo: '000000063' }],
              },
            }),
            snapshot: {
              data: {
                clientActionData: {
                  id: 46,
                  savingsAccountId: 63,
                  savingAccountOptions: [{ id: 63, accountNo: '000000063' }],
                },
              },
            },
            parent: { snapshot: { params: { clientId: '46' } }, parent: { snapshot: { params: { clientId: '46' } } } },
          },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UpdateClientSavingsAccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders resolved customer data', () => {
    expect(component.clientSavingsAccountForm.get('savingsAccountId').value).toBe(63);
  });
});

import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';

import { CreateLoansAccountComponent } from './create-loans-account.component';

describe('CreateLoansAccountComponent', () => {
  let component: CreateLoansAccountComponent;
  let fixture: ComponentFixture<CreateLoansAccountComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [CreateLoansAccountComponent],
      providers: [{ provide: ActivatedRoute, useValue: { data: of({ loansAccountTemplate: { clientId: 12 } }) } }],
    })
      .overrideComponent(CreateLoansAccountComponent, { set: { template: '' } })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateLoansAccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.draftScope).toEqual({ workflow: 'loan', context: 'client', entityId: 12 });
  });
});

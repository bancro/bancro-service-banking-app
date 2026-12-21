import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';

import { CreateSavingsAccountComponent } from './create-savings-account.component';

describe('CreateSavingsAccountComponent', () => {
  let component: CreateSavingsAccountComponent;
  let fixture: ComponentFixture<CreateSavingsAccountComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [CreateSavingsAccountComponent],
      providers: [{ provide: ActivatedRoute, useValue: { data: of({ savingsAccountTemplate: { clientId: 12 } }) } }],
    })
      .overrideComponent(CreateSavingsAccountComponent, { set: { template: '' } })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateSavingsAccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.draftScope).toEqual({ workflow: 'savings', context: 'client', entityId: 12 });
  });
});

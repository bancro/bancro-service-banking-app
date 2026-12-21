import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DisburseComponent } from './disburse.component';

describe('DisburseComponent', () => {
  let component: DisburseComponent;
  let fixture: ComponentFixture<DisburseComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [DisburseComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DisburseComponent);
    component = fixture.componentInstance;
    component.dataObject = { amount: 1250, paymentTypeOptions: [{ id: 1, name: 'Cash' }] };
    fixture.detectChanges();
  });

  it('renders the supplied loan action template', () => {
    expect(component.disbursementLoanForm.get('transactionAmount').value).toBe(1250);
  });
});

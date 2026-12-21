import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ForeclosureComponent } from './foreclosure.component';

describe('ForeclosureComponent', () => {
  let component: ForeclosureComponent;
  let fixture: ComponentFixture<ForeclosureComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [ForeclosureComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ForeclosureComponent);
    component = fixture.componentInstance;
    component.dataObject = { amount: 1250, date: [2026, 12, 1], principalPortion: 1200, interestPortion: 50 };
    fixture.detectChanges();
  });

  it('renders the supplied loan action template', () => {
    expect(component.foreclosureForm.get('transactionAmount').value).toBe(1250);
    expect(component.foreclosureForm.get('transactionAmount').disabled).toBe(true);
  });
});

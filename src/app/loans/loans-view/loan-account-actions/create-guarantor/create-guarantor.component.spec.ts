import { SharedModule } from 'app/shared/shared.module';
import { waitForAsync as async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateGuarantorComponent } from './create-guarantor.component';

describe('CreateGuarantorComponent', () => {
  let component: CreateGuarantorComponent;
  let fixture: ComponentFixture<CreateGuarantorComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedModule],
      declarations: [CreateGuarantorComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateGuarantorComponent);
    component = fixture.componentInstance;
    component.dataObject = { allowedClientRelationshipTypes: [{ id: 1, name: 'Spouse' }] };
    fixture.detectChanges();
  });

  it('renders the supplied loan action template', () => {
    expect(component.relationTypes.length).toBe(1);
    expect(component.newGuarantorForm.valid).toBe(false);
  });
});

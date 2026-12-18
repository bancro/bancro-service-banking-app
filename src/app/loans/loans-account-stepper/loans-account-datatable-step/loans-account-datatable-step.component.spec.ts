import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoansAccountDatatableStepComponent } from './loans-account-datatable-step.component';

describe('LoansAccountDatatableStepComponent', () => {
  let component: LoansAccountDatatableStepComponent;
  let fixture: ComponentFixture<LoansAccountDatatableStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LoansAccountDatatableStepComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LoansAccountDatatableStepComponent);
    component = fixture.componentInstance;
    component.datatableData = {
      registeredTableName: 'qa_fields',
      columnHeaderData: [
        { columnName: 'id', columnDisplayType: 'INTEGER', isColumnNullable: false },
        { columnName: 'reference', columnDisplayType: 'STRING', isColumnNullable: false },
      ],
    };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.datatableForm.contains('id')).toBe(false);
    expect(component.datatableForm.get('reference').hasError('required')).toBe(true);
    component.datatableForm.get('reference').setValue('QA-reference');
    expect(component.payload.registeredTableName).toBe('qa_fields');
    expect(component.payload.data.reference).toBe('QA-reference');
  });
});

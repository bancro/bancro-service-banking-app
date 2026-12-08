import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientDatatableStepComponent } from './client-datatable-step.component';

describe('ClientDatatableStepComponent', () => {
  let component: ClientDatatableStepComponent;
  let fixture: ComponentFixture<ClientDatatableStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ClientDatatableStepComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ClientDatatableStepComponent);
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

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { By } from '@angular/platform-browser';
import { BehaviorSubject, of } from 'rxjs';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { HasPermissionDirective } from 'app/directives/has-permission/has-permission.directive';
import { DateFormatPipe } from 'app/pipes/date-format.pipe';
import { DatetimeFormatPipe } from 'app/pipes/datetime-format.pipe';
import { EntityDatatableTabComponent } from 'app/shared/tabs/entity-datatable-tab/entity-datatable-tab.component';
import { DatatableMultiRowComponent } from 'app/shared/tabs/entity-datatable-tab/datatable-multi-row/datatable-multi-row.component';
import { DatatableSingleRowComponent } from 'app/shared/tabs/entity-datatable-tab/datatable-single-row/datatable-single-row.component';
import { RecurringDepositDatatableTabComponent } from './recurring-deposit-datatable-tab.component';

describe('RecurringDepositDatatableTabComponent resolved data workflow', () => {
  let fixture: ComponentFixture<RecurringDepositDatatableTabComponent>;
  let routeData: BehaviorSubject<any>;
  let model: any;
  beforeEach(async () => {
    model = {
      columnHeaders: [
        { columnName: 'Evidence', columnDisplayType: 'STRING', columnLength: 80, isColumnNullable: true },
      ],
      data: [{ row: ['Reviewed evidence'] }],
    };
    routeData = new BehaviorSubject({ recurringDepositDatatable: model });
    await TestBed.configureTestingModule({
      declarations: [
        RecurringDepositDatatableTabComponent,
        EntityDatatableTabComponent,
        DatatableSingleRowComponent,
        DatatableMultiRowComponent,
        HasPermissionDirective,
      ],
      providers: [
        DateFormatPipe,
        DatetimeFormatPipe,
        { provide: AuthenticationService, useValue: { getCredentials: () => ({ permissions: [] as string[] }) } },
        {
          provide: ActivatedRoute,
          useValue: {
            data: routeData,
            params: of({ datatableName: 'Evidence' }),
            snapshot: {
              params: { datatableName: 'Evidence' },
              queryParams: {},
              paramMap: convertToParamMap({ datatableName: 'Evidence' }),
            },
            parent: { parent: { snapshot: { paramMap: convertToParamMap({ productId: '42' }) } } },
          },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(RecurringDepositDatatableTabComponent);
    fixture.detectChanges();
  });
  it('passes the resolved entity and record through to the real renderer', () => {
    expect(fixture.componentInstance.entityId).toBe('42');
    const child = fixture.debugElement.query(By.directive(DatatableSingleRowComponent)).componentInstance;
    expect(child.entityId).toBe('42');
    expect(child.dataObject).toBe(model);
    expect(fixture.nativeElement.textContent).toContain('Reviewed evidence');
  });
  it('switches to a multi-row renderer when the id column is not first', () => {
    model = { columnHeaders: [model.columnHeaders[0], { columnName: 'id', columnDisplayType: 'INTEGER' }], data: [] };
    routeData.next({ recurringDepositDatatable: model });
    fixture.detectChanges();
    expect(fixture.componentInstance.multiRowDatatableFlag).toBe(true);
    expect(fixture.debugElement.query(By.directive(DatatableMultiRowComponent))).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('No entries yet');
  });
  it('handles an empty schema without crashing the route', () => {
    routeData.next({ recurringDepositDatatable: { columnHeaders: [], data: [] } });
    fixture.detectChanges();
    expect(fixture.componentInstance.multiRowDatatableFlag).toBe(false);
    expect(fixture.nativeElement.textContent).toContain('This form has not been completed yet');
  });
});

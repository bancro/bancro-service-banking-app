import { AfterViewInit, Component, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { SharedModule } from '../shared.module';
import { PaginationComponent } from './pagination.component';

@Component({
  template: `<table mat-table [dataSource]="rows">
      <ng-container matColumnDef="id"
        ><td mat-cell *matCellDef="let row">{{ row.id }}</td></ng-container
      >
      <tr mat-row *matRowDef="let row; columns: ['id']"></tr>
    </table>
    <mifosx-pagination [pageSize]="10" [pageSizeOptions]="[10, 25, 50]" showFirstLastButtons></mifosx-pagination>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class PagedTableHostComponent implements AfterViewInit {
  rows = new MatTableDataSource(Array.from({ length: 136 }, (_, id) => ({ id })));
  @ViewChild(MatPaginator) paginator: MatPaginator;
  ngAfterViewInit(): void {
    this.rows.paginator = this.paginator;
  }
}

describe('Native pagination', () => {
  let fixture: ComponentFixture<PaginationComponent>;

  beforeEach(waitForAsync(() => {
    // Exercise the real module scope; the global test bootstrap otherwise hides missing forms imports.
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [SharedModule, NoopAnimationsModule],
      declarations: [PagedTableHostComponent],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();
  }));

  it('emits compatible server page events and retains first/last boundaries', () => {
    fixture = TestBed.createComponent(PaginationComponent);
    const paginator = fixture.componentInstance;
    paginator.length = 4230;
    paginator.pageSize = 25;
    paginator.pageSizeOptions = [25, 50, 100];
    paginator.showFirstLastButtons = true;
    const events: any[] = [];
    paginator.page.subscribe((event) => events.push(event));
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    expect((page.querySelector('.mat-paginator-navigation-first') as HTMLButtonElement).disabled).toBe(true);
    (page.querySelector('.mat-paginator-navigation-next') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(events[0]).toEqual(
      jasmine.objectContaining({ pageIndex: 1, previousPageIndex: 0, pageSize: 25, length: 4230 }),
    );
    (page.querySelector('.mat-paginator-navigation-last') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(paginator.pageIndex).toBe(169);
    expect(page.querySelector('.page-range').textContent).toContain('4230');
    expect((page.querySelector('.mat-paginator-navigation-next') as HTMLButtonElement).disabled).toBe(true);
    page.querySelectorAll('button').forEach((button) => expect(button.querySelector('svg')).toBeTruthy());
    expect(page.querySelector('mat-select, mat-form-field')).toBeNull();
  });

  it('preserves page-size semantics and ignores changes while disabled', async () => {
    fixture = TestBed.createComponent(PaginationComponent);
    const paginator = fixture.componentInstance;
    paginator.length = 136;
    paginator.pageSize = 10;
    paginator.pageSizeOptions = [5, 10, 25, 50];
    fixture.detectChanges();
    await fixture.whenStable();
    expect(
      (fixture.nativeElement.querySelector('select') as HTMLSelectElement).selectedOptions[0].textContent.trim(),
    ).toBe('10');
    paginator.nextPage();
    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');
    select.value = Array.from(select.options).find((option) => option.textContent.trim() === '25').value;
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(paginator.pageSize).toBe(25);
    expect(paginator.pageIndex).toBe(0);
    paginator.disabled = true;
    paginator.changeSize('50');
    expect(paginator.pageSize).toBe(25);
    paginator.changeSize('-1');
    expect(paginator.pageSize).toBe(25);
  });

  it('continues to provide MatPaginator to existing table data sources and view queries', async () => {
    const host = TestBed.createComponent(PagedTableHostComponent);
    host.detectChanges();
    await host.whenStable();
    host.detectChanges();
    expect(host.componentInstance.paginator instanceof PaginationComponent).toBe(true);
    expect(host.nativeElement.querySelectorAll('tr.mat-mdc-row').length).toBe(10);
    (host.nativeElement.querySelector('.mat-paginator-navigation-next') as HTMLButtonElement).click();
    host.detectChanges();
    await host.whenStable();
    host.detectChanges();
    expect(host.nativeElement.querySelector('tr.mat-mdc-row').textContent.trim()).toBe('10');
    (host.nativeElement.querySelector('.mat-paginator-navigation-last') as HTMLButtonElement).click();
    host.detectChanges();
    await host.whenStable();
    host.detectChanges();
    expect(host.nativeElement.querySelectorAll('tr.mat-mdc-row').length).toBe(6);
    host.destroy();
  });
});

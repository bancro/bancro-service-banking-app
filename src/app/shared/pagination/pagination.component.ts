import { ChangeDetectionStrategy, Component, forwardRef, HostBinding } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';

/** Native presentation with the existing paginator contract for server and MatTableDataSource consumers. */
@Component({
  selector: 'mifosx-pagination',
  exportAs: 'matPaginator',
  templateUrl: './pagination.component.html',
  styleUrls: ['./pagination.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: MatPaginator, useExisting: forwardRef(() => PaginationComponent) }],
  standalone: false,
})
export class PaginationComponent extends MatPaginator {
  @HostBinding('attr.role') role = 'group';
  @HostBinding('class.bc-pagination') nativePaginationClass = true;
  get visiblePageCount(): number {
    return Math.max(1, this.getNumberOfPages());
  }

  changeSize(value: string | number): void {
    const size = Number(value);
    if (!this.disabled && Number.isSafeInteger(size) && size > 0 && this._displayedPageSizeOptions.includes(size)) {
      this._changePageSize(size);
    }
  }
}

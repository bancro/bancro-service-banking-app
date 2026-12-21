import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
@Component({
  selector: 'mifosx-tellers',
  templateUrl: './tellers.component.html',
  styleUrls: ['./tellers.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TellersComponent implements OnInit, OnDestroy {
  rows: any[] = [];
  text = '';
  status = '';
  page = 0;
  pageSize = 10;
  descending = false;
  error = '';
  private destroyed = new Subject<void>();
  constructor(private route: ActivatedRoute) {}
  ngOnInit(): void {
    this.route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.rows = Array.isArray(data.tellers) ? data.tellers : [];
      this.error = Array.isArray(data.tellers) ? '' : 'Teller directory could not be loaded. Reload the page to retry.';
      this.page = 0;
    });
  }
  get filtered(): any[] {
    const q = this.text.trim().toLowerCase();
    return this.rows
      .filter(
        (row) =>
          (!this.status || row.status === this.status) &&
          [row.name, row.officeName, row.id].some((v) =>
            String(v ?? '')
              .toLowerCase()
              .includes(q),
          ),
      )
      .sort((a, b) => (String(a.name).localeCompare(String(b.name)) || a.id - b.id) * (this.descending ? -1 : 1));
  }
  get visibleRows(): any[] {
    return this.filtered.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize);
  }
  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filtered.length / this.pageSize));
  }
  changePage(page: number): void {
    if (Number.isInteger(page) && page >= 0 && page < this.totalPages) {
      this.page = page;
    }
  }
  reset(): void {
    this.text = '';
    this.status = '';
    this.page = 0;
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
  }
}

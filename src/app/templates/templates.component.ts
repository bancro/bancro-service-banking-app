import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Subject, Subscription } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { TemplatesService } from './templates.service';
@Component({
  selector: 'mifosx-templates',
  templateUrl: './templates.component.html',
  styleUrls: ['./templates.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TemplatesComponent implements OnInit, OnDestroy {
  templatesData: any[] = [];
  loading = false;
  error = '';
  search = '';
  entity = '';
  type = '';
  pageIndex = 0;
  pageSize = 10;
  sortDirection = 1;
  private request: Subscription;
  private destroyed = new Subject<void>();
  constructor(
    private service: TemplatesService,
    private auth: AuthenticationService,
  ) {}
  get canCreate(): boolean {
    const p = this.auth.getCredentials()?.permissions || [];
    return p.includes('ALL_FUNCTIONS') || p.includes('CREATE_TEMPLATE');
  }
  get filtered(): any[] {
    const term = this.search.trim().toLowerCase();
    return this.templatesData
      .filter(
        (row) =>
          (!this.entity || row.entity === this.entity) &&
          (!this.type || row.type === this.type) &&
          [row.name, row.entity, row.type].some((value) =>
            String(value || '')
              .toLowerCase()
              .includes(term),
          ),
      )
      .sort((a, b) => this.sortDirection * String(a.name).localeCompare(String(b.name)) || Number(a.id) - Number(b.id));
  }
  get rows(): any[] {
    return this.filtered.slice(this.pageIndex * this.pageSize, (this.pageIndex + 1) * this.pageSize);
  }
  get entities(): string[] {
    return [...new Set(this.templatesData.map((row) => row.entity))].sort();
  }
  get types(): string[] {
    return [...new Set(this.templatesData.map((row) => row.type))].sort();
  }
  ngOnInit(): void {
    this.load();
  }
  load(): void {
    this.request?.unsubscribe();
    this.loading = true;
    this.error = '';
    this.templatesData = [];
    this.pageIndex = 0;
    this.request = this.service
      .getTemplates()
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: (data) => {
          this.templatesData = Array.isArray(data) ? data : [];
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.error = 'The template library could not be loaded. Try again.';
        },
      });
  }
  applyFilter(value: string): void {
    this.search = value;
    this.pageIndex = 0;
  }
  reset(): void {
    this.search = '';
    this.entity = '';
    this.type = '';
    this.pageIndex = 0;
  }
  sort(): void {
    this.sortDirection *= -1;
    this.pageIndex = 0;
  }
  page(event: { pageIndex: number; pageSize: number }): void {
    this.pageSize = event.pageSize;
    this.pageIndex = Math.max(0, Math.min(event.pageIndex, Math.ceil(this.filtered.length / this.pageSize) - 1));
  }
  ngOnDestroy(): void {
    this.request?.unsubscribe();
    this.destroyed.next();
    this.destroyed.complete();
  }
}

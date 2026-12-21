import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { PageEvent } from '@angular/material/paginator';
import { Subscription } from 'rxjs';
import { environment } from 'environments/environment';
import { ClientsService } from './clients.service';

@Component({
  selector: 'mifosx-clients',
  templateUrl: './clients.component.html',
  styleUrls: ['./clients.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ClientsComponent implements OnInit, OnDestroy {
  dataSource: any[] = [];
  totalRows = 0;
  isLoading = false;
  hasSearched = false;
  error = '';
  pageSize = 10;
  currentPage = 0;
  queryText = '';
  filterText = '';
  sortAttribute = '';
  sortDirection = '';
  private request: Subscription;

  constructor(private clientService: ClientsService) {}

  ngOnInit() {
    if (environment.preloadClients) {
      this.getClients();
    }
  }
  ngOnDestroy() {
    this.request?.unsubscribe();
  }
  search(value: string) {
    this.filterText = value.trim();
    this.currentPage = 0;
    this.getClients();
  }
  getClients() {
    this.request?.unsubscribe();
    this.isLoading = true;
    this.hasSearched = true;
    this.error = '';
    this.dataSource = [];
    this.request = this.clientService
      .searchByText(this.filterText, this.currentPage, this.pageSize, this.sortAttribute, this.sortDirection, true)
      .subscribe({
        next: (data: any) => {
          this.dataSource = data.content || [];
          this.totalRows = data.totalElements;
          this.isLoading = false;
        },
        error: () => {
          this.error = 'Unable to load clients. Please try again.';
          this.totalRows = 0;
          this.isLoading = false;
        },
      });
  }
  pageChanged(event: PageEvent) {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.getClients();
  }
  sortBy(key: string) {
    this.sortDirection =
      this.sortAttribute !== key || this.sortDirection === '' ? 'asc' : this.sortDirection === 'asc' ? 'desc' : '';
    this.sortAttribute = this.sortDirection ? key : '';
    this.currentPage = 0;
    this.getClients();
  }
  ariaSort(key: string): string {
    return this.sortAttribute !== key ? 'none' : this.sortDirection === 'asc' ? 'ascending' : 'descending';
  }
}

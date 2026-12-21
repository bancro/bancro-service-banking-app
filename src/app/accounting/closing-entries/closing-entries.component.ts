import { closureDate } from './closure-date';
import {
  Component,
  OnDestroy,
  AfterViewInit,
  ViewChild,
  ElementRef,
  TemplateRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ConfigurationWizardService } from '../../configuration-wizard/configuration-wizard.service';
import { PopoverService } from '../../configuration-wizard/popover/popover.service';
@Component({
  selector: 'mifosx-closing-entries',
  templateUrl: './closing-entries.component.html',
  styleUrls: ['./closing-entries.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ClosingEntriesComponent implements OnDestroy, AfterViewInit {
  rows: any[] = [];
  filtered: any[] = [];
  query = '';
  page = 0;
  pageSize = 10;
  officeId = '';
  offices: any[] = [];
  sortField = 'closingDate';
  ascending = false;
  private destroyed = new Subject<void>();
  private timer: ReturnType<typeof setTimeout>;
  @ViewChild('buttonCreateClosure') buttonCreateClosure: ElementRef<any>;
  @ViewChild('templateButtonCreateClosure') templateButtonCreateClosure: TemplateRef<any>;
  @ViewChild('closuresTable') closuresTable: ElementRef<any>;
  @ViewChild('templateClosuresTable') templateClosuresTable: TemplateRef<any>;
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    public configurationWizardService: ConfigurationWizardService,
    private popoverService: PopoverService,
  ) {
    route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.offices = data.offices || [];
      this.rows = (data.glAccountClosures || []).map((item: any) => ({
        ...item,
        closingDate: closureDate(item.closingDate),
      }));
      this.applyFilter(this.query);
    });
  }
  showPopover(
    template: TemplateRef<any>,
    target: HTMLElement | ElementRef<any>,
    position: string,
    backdrop: boolean,
  ): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.popoverService.open(template, target, position, backdrop, {}), 200);
  }
  ngAfterViewInit(): void {
    if (this.configurationWizardService.showClosingEntriesPage) {
      this.showPopover(this.templateButtonCreateClosure, this.buttonCreateClosure, 'bottom', true);
    } else if (this.configurationWizardService.showClosingEntriesList) {
      this.showPopover(this.templateClosuresTable, this.closuresTable, 'top', true);
    }
  }
  nextStep(): void {
    this.configurationWizardService.showClosingEntriesPage = false;
    this.configurationWizardService.showClosingEntriesList = false;
    this.configurationWizardService.showCreateJournalEntries = true;
    this.router.navigate(['/accounting']);
  }
  previousStep(): void {
    this.configurationWizardService.showClosingEntriesPage = false;
    this.configurationWizardService.showClosingEntriesList = false;
    this.configurationWizardService.showClosingEntries = true;
    this.router.navigate(['/accounting']);
  }
  applyFilter(query: string): void {
    this.query = query;
    const term = query.trim().toLowerCase();
    this.filtered = this.rows.filter(
      (row) =>
        (!this.officeId || String(row.officeId) === this.officeId) &&
        [row.officeName, row.closingDate, row.comments, row.createdByUsername].some((value) =>
          String(value || '')
            .toLowerCase()
            .includes(term),
        ),
    );
    this.page = 0;
    this.sortRows();
  }
  sort(field: string): void {
    this.ascending = this.sortField === field ? !this.ascending : true;
    this.sortField = field;
    this.sortRows();
  }
  private sortRows(): void {
    this.filtered.sort(
      (a, b) =>
        String(a[this.sortField] || '').localeCompare(String(b[this.sortField] || ''), undefined, { numeric: true }) *
        (this.ascending ? 1 : -1),
    );
  }
  get visibleRows(): any[] {
    return this.filtered.slice(this.page * this.pageSize, (this.page + 1) * this.pageSize);
  }
  get start(): number {
    return this.filtered.length ? this.page * this.pageSize + 1 : 0;
  }
  get end(): number {
    return Math.min((this.page + 1) * this.pageSize, this.filtered.length);
  }
  changePageSize(value: string): void {
    this.pageSize = Number(value);
    this.page = 0;
  }
  previous(): void {
    if (this.page > 0) {
      this.page--;
    }
  }
  next(): void {
    if (this.end < this.filtered.length) {
      this.page++;
    }
  }
  ngOnDestroy(): void {
    this.destroyed.next();
    this.destroyed.complete();
    clearTimeout(this.timer);
  }
}

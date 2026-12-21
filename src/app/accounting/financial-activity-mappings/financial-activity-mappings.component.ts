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
  selector: 'mifosx-financial-activity-mappings',
  templateUrl: './financial-activity-mappings.component.html',
  styleUrls: ['./financial-activity-mappings.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FinancialActivityMappingsComponent implements OnDestroy, AfterViewInit {
  rows: any[] = [];
  filtered: any[] = [];
  query = '';
  page = 0;
  pageSize = 10;
  sortField = 'name';
  ascending = true;
  private destroyed = new Subject<void>();
  private timer: ReturnType<typeof setTimeout>;
  @ViewChild('buttonDefineMapping') buttonDefineMapping: ElementRef<any>;
  @ViewChild('templateButtonDefineMapping') templateButtonDefineMapping: TemplateRef<any>;
  @ViewChild('activitiesTable') activitiesTable: ElementRef<any>;
  @ViewChild('templateActivitiesTable') templateActivitiesTable: TemplateRef<any>;
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    public configurationWizardService: ConfigurationWizardService,
    private popoverService: PopoverService,
  ) {
    route.data.pipe(takeUntil(this.destroyed)).subscribe((data) => {
      this.rows = (data.financialActivityAccounts || []).map((item: any) => ({
        ...item,
        name: (item.financialActivityData?.name || '')
          .replace(/([a-z])([A-Z])/g, '$1 $2')
          .replace(/^./, (letter: string) => letter.toUpperCase()),
        accountName: item.glAccountData?.name || '—',
        accountCode: item.glAccountData?.glCode || '—',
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
    if (this.configurationWizardService.showAccountsLinkedPage) {
      this.showPopover(this.templateButtonDefineMapping, this.buttonDefineMapping, 'bottom', true);
    } else if (this.configurationWizardService.showAccountsLinkedList) {
      this.showPopover(this.templateActivitiesTable, this.activitiesTable, 'top', true);
    }
  }
  nextStep(): void {
    this.configurationWizardService.showAccountsLinkedPage = false;
    this.configurationWizardService.showAccountsLinkedList = false;
    this.configurationWizardService.showMigrateOpeningBalances = true;
    this.router.navigate(['/accounting']);
  }
  previousStep(): void {
    this.configurationWizardService.showAccountsLinkedPage = false;
    this.configurationWizardService.showAccountsLinkedList = false;
    this.configurationWizardService.showAccountsLinked = true;
    this.router.navigate(['/accounting']);
  }
  applyFilter(query: string): void {
    this.query = query;
    const term = query.trim().toLowerCase();
    this.filtered = this.rows.filter((row) =>
      [row.name, row.accountName, row.accountCode].some((value) =>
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

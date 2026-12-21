import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { BulkImports } from 'app/organization/bulk-import/view-bulk-import/bulk-imports';

const categories: Record<string, string[]> = {
  'Customers & organisation': ['Clients', 'Groups', 'Centers', 'Offices', 'Employees', 'Users', 'Guarantors'],
  Accounts: [
    'Loan Accounts',
    'Savings Accounts',
    'Fixed Deposit Accounts',
    'Recurring Deposit Accounts',
    'Share Accounts',
  ],
  'Transactions & accounting': [
    'Journal Entries',
    'Chart of Accounts',
    'Loan Repayments',
    'Savings Transactions',
    'Fixed Deposit Transactions',
    'Recurring Deposit Transactions',
  ],
};
const descriptions: Record<string, string> = {
  Clients: 'Individual and corporate customers',
  'Journal Entries': 'Balanced debit and credit journal entries',
  'Chart of Accounts': 'General ledger accounts and classifications',
  'Loan Repayments': 'Repayments against existing loans',
  Guarantors: 'Guarantor details for loans',
};
@Component({
  selector: 'mifosx-app-data-import',
  templateUrl: './data-import.component.html',
  styleUrls: ['./data-import.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DataImportComponent {
  readonly imports: typeof BulkImports;
  readonly categories = Object.keys(categories);
  readonly customFormsSelected: boolean;
  search = '';
  category = '';
  constructor(route: ActivatedRoute, authentication: AuthenticationService) {
    this.customFormsSelected = route.snapshot.queryParamMap.has('datatable');
    const permissions = authentication.getCredentials()?.permissions || [];
    this.imports = BulkImports.filter(
      (item) =>
        permissions.includes('ALL_FUNCTIONS') ||
        permissions.includes(item.permission) ||
        (item.permission.startsWith('READ_') && permissions.includes('ALL_FUNCTIONS_READ')),
    );
  }
  description(name: string): string {
    return descriptions[name] || 'Download a template, upload and review results';
  }
  get visibleImports() {
    const query = this.search.trim().toLowerCase();
    return this.imports.filter(
      (item) =>
        (!this.category || categories[this.category]?.includes(item.name)) &&
        (!query || (item.name + ' ' + this.description(item.name)).toLowerCase().includes(query)),
    );
  }
  resetFilters(): void {
    this.search = '';
    this.category = '';
  }
}

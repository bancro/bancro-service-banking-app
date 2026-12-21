import { Component, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
@Component({
  selector: 'mifosx-view-audit',
  templateUrl: './view-audit.component.html',
  styleUrls: ['./view-audit.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ViewAuditComponent implements OnDestroy {
  audit: any = {};
  entries: { name: string; value: string }[] = [];
  error = '';
  readonly fields = [
    { key: 'id', label: 'Audit ID' },
    { key: 'processingResult', label: 'Status' },
    { key: 'maker', label: 'Made by' },
    { key: 'checker', label: 'Checked by' },
    { key: 'actionName', label: 'Action' },
    { key: 'entityName', label: 'Entity' },
    { key: 'resourceId', label: 'Resource ID' },
    { key: 'officeName', label: 'Office' },
    { key: 'savingsAccountNo', label: 'Savings account' },
    { key: 'loanAccountNo', label: 'Loan account' },
  ];
  private destroy$ = new Subject<void>();
  constructor(route: ActivatedRoute) {
    route.data.pipe(takeUntil(this.destroy$)).subscribe((data) => {
      this.audit = data.auditTrail || {};
      this.entries = [];
      this.error = '';
      try {
        const input = JSON.parse(this.audit.commandAsJson || '{}');
        if (!input || typeof input !== 'object' || Array.isArray(input)) {
          throw new Error();
        }
        const safe = this.redact(input);
        this.entries = Object.entries(safe).map(([name, value]) => ({
          name,
          value: typeof value === 'string' ? value : JSON.stringify(value, null, 2),
        }));
      } catch {
        this.error = 'The saved command cannot be displayed. The audit summary is still available.';
      }
    });
  }
  private redact(value: any, depth: number = 0): any {
    if (depth > 12) {
      return '[Nested content omitted]';
    }
    if (Array.isArray(value)) {
      return value.map((item) => this.redact(item, depth + 1));
    }
    if (value && typeof value === 'object') {
      return Object.entries(value).reduce((result, [key, item]) => {
        result[key] = /password|secret|token|authorization|api.?key|server.?key|private.?key|credential/i.test(key)
          ? '[Hidden]'
          : this.redact(item, depth + 1);
        return result;
      }, Object.create(null));
    }
    return value;
  }
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

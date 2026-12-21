import { Component, Input, OnChanges, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { SystemService } from 'app/system/system.service';
import { Subject } from 'rxjs';
import { takeUntil, timeout } from 'rxjs/operators';

@Component({
  selector: 'mifosx-record-data-forms',
  templateUrl: './record-data-forms.component.html',
  styleUrls: ['./record-data-forms.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class RecordDataFormsComponent implements OnChanges, OnDestroy {
  @Input() entityId: string;
  @Input() entityType = 'staff';
  @Input() applicationTable = 'm_staff';
  tables: any[] = [];
  table = '';
  data: any;
  error = '';
  busy = false;
  private readonly cancel = new Subject<void>();
  private readonly selectCancel = new Subject<void>();
  constructor(private system: SystemService) {}
  ngOnChanges(): void {
    this.cancel.next();
    this.selectCancel.next();
    this.table = '';
    this.data = null;
    this.error = '';
    this.tables = [];
    if (!this.entityId) {
      return;
    }
    this.busy = true;
    this.system
      .getEntityDatatables(this.applicationTable)
      .pipe(timeout(30000), takeUntil(this.cancel))
      .subscribe({
        next: (tables) => {
          this.tables = tables as any[];
          this.busy = false;
        },
        error: () => {
          this.error = 'Custom forms could not be loaded. Please retry.';
          this.busy = false;
        },
      });
  }
  select(): void {
    this.selectCancel.next();
    this.data = null;
    this.error = '';
    if (!this.table) {
      return;
    }
    this.busy = true;
    this.system
      .getEntityDatatable(String(this.entityId), this.table)
      .pipe(timeout(30000), takeUntil(this.cancel), takeUntil(this.selectCancel))
      .subscribe({
        next: (data) => {
          this.data = data;
          this.busy = false;
        },
        error: () => {
          this.error = 'This form could not be opened. Check your access or retry.';
          this.busy = false;
        },
      });
  }
  ngOnDestroy(): void {
    this.cancel.next();
    this.cancel.complete();
    this.selectCancel.next();
    this.selectCancel.complete();
  }
}

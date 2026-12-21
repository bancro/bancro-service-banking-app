import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { SystemService } from 'app/system/system.service';

@Component({
  selector: 'mifosx-cob-workflow',
  templateUrl: './cob-workflow.component.html',
  styleUrls: ['./cob-workflow.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CobWorkflowComponent implements OnInit, OnDestroy {
  waitTime = 30000;
  isCatchUpRunning = true;
  statusKnown = false;
  loading = false;
  starting = false;
  error = '';
  timer: any;
  private destroyed = new Subject<void>();
  private disposed = false;
  constructor(private systemService: SystemService) {}
  ngOnInit(): void {
    this.getCOBCatchUpStatus();
  }
  ngOnDestroy(): void {
    this.disposed = true;
    clearTimeout(this.timer);
    this.destroyed.next();
    this.destroyed.complete();
  }
  getCOBCatchUpStatus(): void {
    if (this.disposed || this.loading || this.starting) {
      return;
    }
    clearTimeout(this.timer);
    this.loading = true;
    this.error = '';
    this.systemService
      .getCOBCatchUpStatus()
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: (response: any) => {
          this.isCatchUpRunning = !!response.isCatchUpRunning;
          this.statusKnown = true;
          this.loading = false;
          this.waitTime = this.isCatchUpRunning ? 5000 : 30000;
          this.timer = setTimeout(() => this.getCOBCatchUpStatus(), this.waitTime);
        },
        error: (response) => {
          this.loading = false;
          this.statusKnown = false;
          this.error =
            response?.error?.userMessageGlobalisationCode === 'error.msg.invalid.instance.type'
              ? 'Close-of-business processing is unavailable on this server. Open the batch-processing server to manage it.'
              : 'Processing status could not be loaded. Refresh to try again.';
        },
      });
  }
  runCatchUp(): void {
    if (this.disposed || this.loading || this.starting || !this.statusKnown || this.isCatchUpRunning) {
      return;
    }
    clearTimeout(this.timer);
    this.starting = true;
    this.error = '';
    this.systemService
      .runCOBCatchUp()
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: () => {
          this.starting = false;
          this.statusKnown = false;
          this.getCOBCatchUpStatus();
        },
        error: () => {
          this.starting = false;
          this.statusKnown = false;
          this.error = 'The start request could not be confirmed. Refresh to check processing status before retrying.';
        },
      });
  }
}

import { Component, Input, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { DraftRestoreError, firstDraftValue } from 'app/shared/application-drafts/application-draft-forms';
import { ApplicationDraftsService, ApplicationDraftScope } from './application-drafts.service';
import { draftState } from 'app/clients/create-client/onboarding-drafts.service';

@Component({
  selector: 'mifosx-application-drafts',
  templateUrl: './application-drafts.component.html',
  styleUrls: ['./application-drafts.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ApplicationDraftsComponent implements OnInit, OnDestroy {
  @Input() scope: ApplicationDraftScope;
  @Input() capture: () => { state: any; step: number };
  @Input() restore: (saved: any) => Promise<void>;
  @Input() locked = false;
  @Input() label = 'application';
  title = '';
  id = '';
  revision = 0;
  busy = false;
  error = '';
  notice = '';
  items: any[] = [];
  total = 0;
  offset = 0;
  candidate: any;
  discarding = false;
  private destroyed = false;
  submitted = false;
  private submittedNavigation: (() => void) | null = null;

  /** Called only after the account API has accepted submission; retry only removes the working copy. */
  async finishSubmission(navigate: () => void) {
    this.submitted = true;
    this.submittedNavigation = navigate;
    await this.retrySubmittedCleanup();
  }
  async retrySubmittedCleanup() {
    if (!this.submittedNavigation || this.busy) {
      return;
    }
    this.busy = true;
    this.error = '';
    this.notice = 'Application submitted. Removing its saved working copy…';
    try {
      if (this.id) {
        await firstDraftValue(this.service.discard(this.scope, this.id, this.revision));
      }
      this.id = '';
      this.revision = 0;
      this.submittedNavigation();
    } catch (error) {
      if (error?.status === 404) {
        this.id = '';
        this.submittedNavigation();
      } else {
        this.error =
          error?.status === 409
            ? 'Application submitted. A newer draft exists in another session and has been preserved. Review it from the customer page; do not submit this application again.'
            : 'Application submitted, but its saved draft could not be removed. Retry draft cleanup below; this will not submit the application again.';
        this.notice = '';
      }
    } finally {
      this.busy = false;
    }
  }
  ngOnInit() {
    this.title = `My ${this.label}`;
    this.refresh();
  }
  ngOnDestroy() {
    this.destroyed = true;
  }
  constructor(private service: ApplicationDraftsService) {}
  private failure(error: any, action: string) {
    if (error instanceof DraftRestoreError) {
      this.error = `${action}: ${error.message} Your current entries have been kept.`;
      return;
    }
    this.error =
      error?.status === 409
        ? 'This draft changed in another session. Resume the latest saved version before saving again. Your current entries have been kept.'
        : `${action} failed. Check your connection and access, then try again. Your current entries have been kept.`;
  }
  async refresh(offset: number = this.offset) {
    if (this.busy) {
      return;
    }
    this.busy = true;
    this.error = '';
    try {
      const result = await firstDraftValue(this.service.list(this.scope, offset));
      if (!this.destroyed) {
        this.items = result.items;
        this.total = result.total;
        this.offset = offset;
      }
    } catch (error) {
      this.failure(error, 'Loading saved applications');
    } finally {
      this.busy = false;
    }
  }
  async save() {
    if (this.busy || this.candidate || this.submitted || this.locked) {
      return;
    }
    if (!this.title.trim() || this.title.length > 200) {
      this.error = 'Draft name: enter 1 to 200 characters.';
      return;
    }
    this.busy = true;
    this.error = '';
    this.notice = '';
    try {
      const snapshot = this.capture();
      const id = this.id || crypto.randomUUID();
      const result = await firstDraftValue(
        this.service.save(this.scope, id, {
          title: this.title.trim(),
          revision: this.revision,
          step: snapshot.step,
          state: draftState(snapshot.state),
        }),
      );
      if (!this.destroyed) {
        this.id = result.id;
        this.revision = result.revision;
        this.notice =
          'Progress saved. You can sign out and resume here. No account or product has been created or changed.';
      }
    } catch (error) {
      this.failure(error, 'Saving your application');
    } finally {
      this.busy = false;
    }
    if (!this.error && !this.destroyed) {
      await this.refresh(0);
    }
  }
  choose(item: any, discard: boolean = false) {
    if (!this.busy && !this.submitted && !this.locked) {
      this.candidate = item;
      this.discarding = discard;
    }
  }
  cancel() {
    if (!this.busy) {
      this.candidate = null;
    }
  }
  async confirm() {
    if (this.busy || !this.candidate || this.submitted || this.locked) {
      return;
    }
    this.busy = true;
    this.error = '';
    this.notice = '';
    const candidate = this.candidate;
    try {
      if (this.discarding) {
        await firstDraftValue(this.service.discard(this.scope, candidate.id, candidate.revision));
        if (this.id === candidate.id) {
          this.id = '';
          this.revision = 0;
        }
        this.notice = 'Saved draft discarded. The current form has not changed.';
      } else {
        const saved = await firstDraftValue(this.service.get(this.scope, candidate.id));
        await this.restore({ ...saved, state: draftState(saved.state, true) });
        if (this.destroyed) {
          return;
        }
        this.id = saved.id;
        this.revision = saved.revision;
        this.title = saved.title;
        this.notice =
          'Progress restored. Review current product options and any validation messages before submitting.';
      }
      this.candidate = null;
    } catch (error) {
      this.failure(error, this.discarding ? 'Discarding the draft' : 'Resuming the application');
    } finally {
      this.busy = false;
    }
    if (!this.error && !this.destroyed) {
      await this.refresh(0);
    }
  }
}

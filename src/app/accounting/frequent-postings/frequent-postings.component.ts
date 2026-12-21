import { Component, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthenticationService } from 'app/core/authentication/authentication.service';
import { SettingsService } from 'app/settings/settings.service';
import { AccountingService } from '../accounting.service';
import { JournalPostingFormDirective } from '../journal-posting-form';
@Component({
  selector: 'mifosx-frequent-postings',
  templateUrl: './frequent-postings.component.html',
  styleUrls: ['./frequent-postings.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FrequentPostingsComponent extends JournalPostingFormDirective {
  override frequent = true;
  constructor(
    fb: UntypedFormBuilder,
    service: AccountingService,
    settings: SettingsService,
    route: ActivatedRoute,
    router: Router,
    auth: AuthenticationService,
  ) {
    super(fb, service, settings, route, router, auth);
  }
  get frequentPostingsForm() {
    return this.form;
  }
}

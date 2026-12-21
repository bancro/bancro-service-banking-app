import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ProviderSettingsDirective } from '../../provider-settings.directive';
@Component({
  selector: 'mifosx-edit-sms',
  templateUrl: '../../provider-settings.html',
  styleUrls: ['./edit-sms.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditSMSComponent extends ProviderSettingsDirective {
  override kind: 'SMS' | 'S3' | 'NOTIFICATION' = 'SMS';
  override edit = true;
}

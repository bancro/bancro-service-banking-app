import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ProviderSettingsDirective } from '../provider-settings.directive';
@Component({
  selector: 'mifosx-sms',
  templateUrl: '../provider-settings.html',
  styleUrls: ['./sms.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SMSComponent extends ProviderSettingsDirective {
  override kind: 'SMS' | 'S3' | 'NOTIFICATION' = 'SMS';
  override edit = false;
}

import { Component } from '@angular/core';
import { ProviderSettingsDirective } from '../../provider-settings.directive';
@Component({
  selector: 'mifosx-edit-notification',
  templateUrl: '../../provider-settings.html',
  styleUrls: ['./edit-notification.component.scss'],
})
export class EditNotificationComponent extends ProviderSettingsDirective {
  override kind: 'SMS' | 'S3' | 'NOTIFICATION' = 'NOTIFICATION';
  override edit = true;
}

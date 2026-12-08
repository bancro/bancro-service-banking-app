import { Component } from '@angular/core';
import { ProviderSettingsDirective } from '../../provider-settings.directive';
@Component({
  selector: 'mifosx-edit-amazon-s3',
  templateUrl: '../../provider-settings.html',
  styleUrls: ['./edit-amazon-s3.component.scss'],
})
export class EditAmazonS3Component extends ProviderSettingsDirective {
  override kind: 'SMS' | 'S3' | 'NOTIFICATION' = 'S3';
  override edit = true;
}

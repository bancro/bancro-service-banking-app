import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ProviderSettingsDirective } from '../provider-settings.directive';
@Component({
  selector: 'mifosx-amazon-s3',
  templateUrl: '../provider-settings.html',
  styleUrls: ['./amazon-s3.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AmazonS3Component extends ProviderSettingsDirective {
  override kind: 'SMS' | 'S3' | 'NOTIFICATION' = 'S3';
  override edit = false;
}

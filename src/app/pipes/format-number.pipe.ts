import { DecimalPipe } from '@angular/common';
import { Pipe, PipeTransform } from '@angular/core';
import { SettingsService } from 'app/settings/settings.service';

@Pipe({
  name: 'formatNumber',
  standalone: false,
})
export class FormatNumberPipe implements PipeTransform {
  constructor(
    private decimalFormat: DecimalPipe,
    private settingsService: SettingsService,
  ) {}

  transform(value: string | number, ...args: unknown[]): string {
    if (value === null || value === undefined || value === '') {
      if (args[0] !== 'zero') {
        return '';
      }
      value = 0;
    }
    const locale = this.settingsService.language.code;
    const decimals = this.settingsService.decimals;
    const format = `1.${decimals}-${decimals}`;
    return this.decimalFormat.transform(value, format, locale);
  }
}

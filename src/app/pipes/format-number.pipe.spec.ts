import { DecimalPipe } from '@angular/common';
import { SettingsService } from 'app/settings/settings.service';
import { FormatNumberPipe } from './format-number.pipe';

describe('FormatNumberPipe', () => {
  const settings = { language: { code: 'en-US' }, decimals: '2' } as SettingsService;
  const pipe = new FormatNumberPipe(new DecimalPipe('en-US'), settings);

  it('formats an amount with the configured decimal precision', () => {
    expect(pipe.transform(1234.5)).toBe('1,234.50');
  });

  it('distinguishes an absent value from a recorded zero', () => {
    expect(pipe.transform(undefined)).toBe('');
    expect(pipe.transform(0)).toBe('0.00');
  });

  it('can explicitly display an absent amount as zero', () => {
    expect(pipe.transform('', 'zero')).toBe('0.00');
  });
});

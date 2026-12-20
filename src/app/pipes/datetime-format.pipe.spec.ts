import { SettingsService } from 'app/settings/settings.service';
import { DatetimeFormatPipe } from './datetime-format.pipe';

describe('DatetimeFormatPipe', () => {
  const settings = { dateFormat: 'dd MMM YYYY' } as SettingsService;
  const pipe = new DatetimeFormatPipe(settings);

  it('retains the time in the selected display format', () => {
    expect(pipe.transform('2026-12-03T14:30:20')).toBe('03 Dec 2026 14:30:20');
  });

  it('uses a readable default before date preferences load', () => {
    const unset = new DatetimeFormatPipe({ dateFormat: null } as SettingsService);
    expect(unset.transform('2026-12-03T14:30:20')).toBe('03 December 2026 14:30:20');
  });

  it('supports an explicit date-time format', () => {
    expect(pipe.transform('2026-12-03T14:30:20', 'YYYY-MM-DD HH:mm:ss')).toBe('2026-12-03 14:30:20');
  });

  it('leaves an absent timestamp blank', () => {
    expect(pipe.transform(undefined)).toBe('');
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform('')).toBe('');
  });
});

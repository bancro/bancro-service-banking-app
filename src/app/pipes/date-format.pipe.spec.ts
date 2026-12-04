import { SettingsService } from 'app/settings/settings.service';
import { DateFormatPipe } from './date-format.pipe';

describe('DateFormatPipe', () => {
  const settings = { dateFormat: 'dd MMM YYYY' } as SettingsService;
  const pipe = new DateFormatPipe(settings);

  it('formats native date arrays using the selected display format', () => {
    expect(pipe.transform([2026, 12, 3])).toBe('03 Dec 2026');
  });

  it('supports an explicit export date format', () => {
    expect(pipe.transform([2026, 12, 3], 'YYYY-MM-DD')).toBe('2026-12-03');
  });

  it('leaves an absent date blank', () => {
    expect(pipe.transform(undefined)).toBe('');
  });
});

import { closureDate } from './closure-date';
describe('Closing entry calendar dates', () => {
  it('formats API arrays without timestamp conversion', () => {
    expect(closureDate([2026, 1, 9])).toBe('2026-01-09');
    expect(closureDate(new Date(2026, 11, 3))).toBe('2026-12-03');
  });
  it('rejects invalid calendar days and preserves leap days', () => {
    expect(closureDate([2026, 2, 30])).toBe('');
    expect(closureDate('2024-02-29')).toBe('2024-02-29');
    expect(closureDate('2026-02-29')).toBe('');
    expect(closureDate(null)).toBe('');
    expect(closureDate(new Date('invalid'))).toBe('');
  });
});

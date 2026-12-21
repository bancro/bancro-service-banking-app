/** Format local calendar values without a UTC conversion. */
export function localDateText(value: Date | null, includeTime: boolean = false): string {
  if (!(value instanceof Date) || !Number.isFinite(value.getTime())) {
    return '';
  }
  const pad = (part: number) => String(part).padStart(2, '0');
  const date = `${String(value.getFullYear()).padStart(4, '0')}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
  return includeTime ? `${date}T${pad(value.getHours())}:${pad(value.getMinutes())}:${pad(value.getSeconds())}` : date;
}

export function parseLocalDateText(value: string, includeTime: boolean = false): Date | null {
  const pattern = includeTime ? /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/ : /^(\d{4})-(\d{2})-(\d{2})$/;
  const parts = pattern.exec(value);
  if (!parts) {
    return null;
  }
  const [year, month, day, hour, minute, second] = parts.slice(1).map((part) => Number(part || 0));
  const result = new Date(0);
  result.setFullYear(year, month - 1, day);
  result.setHours(hour || 0, minute || 0, second || 0, 0);
  // Reject invalid calendar dates and local times normalized across a DST gap.
  const expected = includeTime && value.length === 16 ? `${value}:00` : value;
  return localDateText(result, includeTime) === expected ? result : null;
}

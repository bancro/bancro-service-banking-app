/** Calendar dates from the API are arrays, not JavaScript timestamp strings. */
export function closureDate(value: unknown): string {
  if (value instanceof Date) {
    if (!Number.isFinite(value.getTime())) {
      return '';
    }
    return [value.getFullYear(), value.getMonth() + 1, value.getDate()]
      .map((part, i) => String(part).padStart(i ? 2 : 4, '0'))
      .join('-');
  }
  const text = Array.isArray(value)
    ? value
        .slice(0, 3)
        .map((part, i) => String(part).padStart(i ? 2 : 4, '0'))
        .join('-')
    : String(value || '');
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) {
    return '';
  }
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return date.getFullYear() === Number(match[1]) &&
    date.getMonth() + 1 === Number(match[2]) &&
    date.getDate() === Number(match[3])
    ? text
    : '';
}

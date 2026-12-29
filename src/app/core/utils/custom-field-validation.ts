export interface CustomFieldValidation {
  type: string;
  required?: boolean;
  code?: string;
  options?: string[];
}
export function customFieldError(rule: CustomFieldValidation, value: any): string | null {
  if (!rule) { return null; }
  const text = value == null ? '' : String(value);
  if (!text.trim()) { return rule.required ? 'This field is required.' : null; }
  const validDate =
    /^\d{4}-\d{2}-\d{2}$/.test(text) &&
    !Number.isNaN(Date.parse(text)) &&
    new Date(text).toISOString().slice(0, 10) === text;
  const rules: { [key: string]: [boolean, string] } = {
    NUBAN: [/^[0-9]{10}$/.test(text), 'Enter exactly 10 digits, including any leading zero.'],
    BVN: [/^[0-9]{11}$/.test(text), 'Enter exactly 11 digits, including any leading zero.'],
    EMAIL: [text.length <= 254 && /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(text), 'Enter a valid email address.'],
    PHONE: [
      /^(?:0[0-9]{10}|\+234[0-9]{10})$/.test(text),
      'Use 11 Nigerian local digits or +234 followed by 10 digits.',
    ],
    ISO_DATE: [validDate, 'Choose a valid date in YYYY-MM-DD format.'],
    CODE_TEXT: [(rule.options || []).includes(text), 'Choose an active value from the configured code list.'],
  };
  const result = rules[rule.type];
  return result?.[0] ? null : result?.[1] || 'Ask an administrator to review the field rule.';
}

export interface SmtpConfiguration {
  username: string;
  host: string;
  port: string;
  useTLS: boolean;
  fromEmail: string;
  fromName: string;
  hasStoredPassword: boolean;
}
export function readSmtpConfiguration(rows: any): SmtpConfiguration {
  if (!Array.isArray(rows)) {
    throw new Error('Invalid email configuration');
  }
  const values: { [key: string]: any } = {};
  rows.forEach((row) => {
    if (row && typeof row.name === 'string') {
      values[row.name] = row.value;
    }
  });
  const text = (name: string) => (values[name] == null ? '' : String(values[name]));
  return {
    username: text('username'),
    host: text('host'),
    port: text('port'),
    useTLS: values.useTLS === true || ['true', '1'].includes(text('useTLS').toLowerCase()),
    fromEmail: text('fromEmail'),
    fromName: text('fromName'),
    hasStoredPassword: !!text('password'),
  };
}

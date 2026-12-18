import { environment } from 'environments/environment';

/** Never attribute legacy shared-browser history to an authenticated user. */
export function recentPagesKey(userId: number): string | null {
  if (!Number.isInteger(userId) || userId <= 0) {
    return null;
  }
  const tenant = localStorage.getItem('mifosXTenantIdentifier') || environment.fineractPlatformTenantId;
  return 'bancroRecentPagesV1:' + JSON.stringify([tenant, userId]);
}

export function readRecentPages(userId: number): string[] {
  try {
    const key = recentPagesKey(userId);
    const entries = key ? JSON.parse(localStorage.getItem(key) || '[]') : [];
    return Array.isArray(entries) ? entries.filter(validPage).slice(-100) : [];
  } catch {
    return [];
  }
}

export function recordRecentPage(userId: number, url: string): void {
  try {
    const key = recentPagesKey(userId);
    const route = url.split(/[?#]/)[0];
    if (!key || !validPage(route)) {
      return;
    }
    const entries = readRecentPages(userId);
    if (entries[entries.length - 1] !== route) {
      localStorage.setItem(key, JSON.stringify([...entries, route].slice(-100)));
    }
  } catch {
    // Optional browser history must not prevent banking navigation.
  }
}

function validPage(value: any): value is string {
  return (
    typeof value === 'string' &&
    /^\/(?!\/)/.test(value) &&
    !/^\/(login|logout|authentication|two-factor-authentication)(\/|$)/.test(value)
  );
}

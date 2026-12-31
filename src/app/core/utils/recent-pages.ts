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

export function recordRecentPage(userId: number, url: string, label?: string): void {
  try {
    const key = recentPagesKey(userId);
    const route = url.split(/[?#]/)[0];
    if (!key || !validPage(route)) {
      return;
    }
    if (label) {
      const labels = JSON.parse(localStorage.getItem(key + ':labels') || '{}');
      labels[route] = label;
      const allowed = new Set([...readRecentPages(userId), route].slice(-100));
      Object.keys(labels).forEach((entry) => {
        if (!allowed.has(entry)) {
          delete labels[entry];
        }
      });
      localStorage.setItem(key + ':labels', JSON.stringify(labels));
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

export function removeRecentPage(userId: number, url: string): void {
  try {
    const key = recentPagesKey(userId);
    if (!key) {
      return;
    }
    const route = url.split(/[?#]/)[0];
    localStorage.setItem(key, JSON.stringify(readRecentPages(userId).filter((entry) => entry !== route)));
    const labels = JSON.parse(localStorage.getItem(key + ':labels') || '{}');
    delete labels[route];
    localStorage.setItem(key + ':labels', JSON.stringify(labels));
  } catch {
    /* Optional history must not interrupt navigation. */
  }
}

export function recentPageLabel(userId: number, url: string): string {
  try {
    const key = recentPagesKey(userId);
    const label = key && JSON.parse(localStorage.getItem(key + ':labels') || '{}')[url];
    if (typeof label === 'string' && label.trim()) {
      return label;
    }
  } catch {
    /* Fall back to a readable route description. */
  }
  const names: { [key: string]: string } = {
    clients: 'Customers',
    'savings-accounts': 'Savings account',
    reports: 'Reports',
    general: 'Overview',
  };
  return url
    .split('/')
    .filter(Boolean)
    .map(
      (part) =>
        names[part] ||
        (/^\d+$/.test(part)
          ? '#' + part
          : decodeURIComponent(part)
              .replace(/-/g, ' ')
              .replace(/^./, (c) => c.toUpperCase())),
    )
    .join(' — ');
}

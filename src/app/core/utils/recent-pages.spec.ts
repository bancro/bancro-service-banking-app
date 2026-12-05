import { readRecentPages, recentPagesKey, recordRecentPage } from './recent-pages';

describe('Recent pages ownership', () => {
  let previousTenant: string;
  const users = [91001, 91002];
  beforeEach(() => {
    previousTenant = localStorage.getItem('mifosXTenantIdentifier');
    localStorage.setItem('mifosXTenantIdentifier', 'recent-pages-test');
    users.forEach((id) => localStorage.removeItem(recentPagesKey(id)));
  });
  afterEach(() => {
    for (const tenant of ['recent-pages-test', 'recent-pages-other']) {
      localStorage.setItem('mifosXTenantIdentifier', tenant);
      users.forEach((id) => localStorage.removeItem(recentPagesKey(id)));
    }
    if (previousTenant === null) {
      localStorage.removeItem('mifosXTenantIdentifier');
    } else {
      localStorage.setItem('mifosXTenantIdentifier', previousTenant);
    }
  });
  it('separates users and tenants, including equal user IDs in different tenants', () => {
    recordRecentPage(91001, '/clients/1115');
    expect(readRecentPages(91002)).toEqual([]);
    recordRecentPage(91002, '/payments');
    expect(readRecentPages(91001)).toEqual(['/clients/1115']);
    localStorage.setItem('mifosXTenantIdentifier', 'recent-pages-other');
    expect(readRecentPages(91001)).toEqual([]);
    recordRecentPage(91001, '/reports');
    expect(readRecentPages(91001)).toEqual(['/reports']);
  });
  it('ignores anonymous navigation, sign-in routes and query or fragment secrets', () => {
    recordRecentPage(undefined, '/clients');
    recordRecentPage(91001, '/login');
    recordRecentPage(91001, '//external.invalid');
    recordRecentPage(91001, '/payments?search=private#token');
    expect(readRecentPages(undefined)).toEqual([]);
    expect(readRecentPages(91001)).toEqual(['/payments']);
  });
  it('bounds history on every write and tolerates invalid stored data', () => {
    localStorage.setItem(recentPagesKey(91001), 'broken JSON');
    expect(readRecentPages(91001)).toEqual([]);
    for (let i = 0; i < 105; i++) {
      recordRecentPage(91001, '/clients/' + i);
    }
    recordRecentPage(91001, '/clients/104');
    expect(readRecentPages(91001).length).toBe(100);
    expect(readRecentPages(91001)[0]).toBe('/clients/5');
  });
  it('never imports unowned legacy browser history', () => {
    const legacy = localStorage.getItem('mifosXLocation');
    try {
      localStorage.setItem('mifosXLocation', JSON.stringify(['/clients/other-user']));
      expect(readRecentPages(91001)).toEqual([]);
    } finally {
      if (legacy === null) {
        localStorage.removeItem('mifosXLocation');
      } else {
        localStorage.setItem('mifosXLocation', legacy);
      }
    }
  });
});

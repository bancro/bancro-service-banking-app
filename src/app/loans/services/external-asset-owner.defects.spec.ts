import { of } from 'rxjs';
import { ExternalAssetOwnerService } from './external-asset-owner.service';

describe('External owner latest transfer page', () => {
  it('loads the final page so a historical pending sale cannot control current actions', () => {
    const oldPage = { totalPages: 3, content: [{ status: 'PENDING' }] };
    const lastPage = { totalPages: 3, content: [{ status: 'CANCELLED' }] };
    const http = { get: jasmine.createSpy().and.returnValues(of(oldPage), of(lastPage)) };
    new ExternalAssetOwnerService(http as any)
      .retrieveExternalAssetOwnerTransfers('2')
      .subscribe((page) => expect(page).toBe(lastPage));
    expect(http.get.calls.count()).toBe(2);
    const params = http.get.calls.mostRecent().args[1].params;
    expect(params.get('loanId')).toBe('2');
    expect(params.get('offset')).toBe('2');
  });
  it('does not request another page for a single-page history', () => {
    const page = { totalPages: 1, content: [] as any[] };
    const http = { get: jasmine.createSpy().and.returnValue(of(page)) };
    new ExternalAssetOwnerService(http as any)
      .retrieveExternalAssetOwnerTransfers('2')
      .subscribe((result) => expect(result).toBe(page));
    expect(http.get.calls.count()).toBe(1);
  });
});

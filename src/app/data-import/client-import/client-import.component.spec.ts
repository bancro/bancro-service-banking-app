import { fakeAsync, tick } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { ClientImportComponent } from './client-import.component';

describe('ClientImportComponent', () => {
  let component: ClientImportComponent;
  let http: any;
  beforeEach(() => {
    http = jasmine.createSpyObj('HttpClient', ['get', 'post']);
    component = new ClientImportComponent(http, { getCredentials: () => ({ userId: 10 }) } as any);
  });
  afterEach(() => component.ngOnDestroy());
  it('filters forms by customer type, permission and search', () => {
    component.catalog = [
      { name: 'Company KYC', subtype: 'Entity', canCreate: true },
      { name: 'Personal KYC', subtype: 'Person', canCreate: true },
      { name: 'Private', subtype: '', canCreate: false },
    ];
    expect(component.forms.map((item) => item.name)).toEqual(['Personal KYC']);
    component.legalForm = '2';
    component.filter = 'kyc';
    expect(component.forms.map((item) => item.name)).toEqual(['Company KYC']);
  });
  it('invalidates an old preview when the uploaded file changes', () => {
    component.preview = { valid: true };
    component.choose({ target: { files: [new File(['test'], 'clients.xlsx')] } });
    expect(component.preview).toBeNull();
  });
  it('does not save an invalid workbook', () => {
    component.file = new File(['test'], 'clients.xlsx');
    component.preview = { valid: false };
    component.save();
    expect(http.post).not.toHaveBeenCalled();
  });
  it('retains the selected file after a failed validation request', () => {
    const file = new File(['test'], 'clients.xlsx');
    component.file = file;
    http.post.and.returnValue(throwError(() => ({ status: 500 })));
    component.validate();
    expect(component.file).toBe(file);
    expect(component.busy).toBe(false);
    expect(component.error).toContain('Client imports');
  });
  it('requires a rejection reason', () => {
    component.batch = { id: 'batch' };
    component.action('reject');
    expect(http.post).not.toHaveBeenCalled();
  });
  it('resumes processing in bounded chunks until completion', fakeAsync(() => {
    component.batch = { id: 'batch' };
    http.post.and.returnValues(
      of({ id: 'batch', rows: [{ status: 'PENDING' }] }),
      of({ id: 'batch', rows: [{ status: 'COMPLETED' }] }),
    );
    component.process();
    tick(250);
    expect(http.post).toHaveBeenCalledTimes(2);
    expect(component.completed).toBe(1);
    expect(component.processing).toBe(false);
  }));
  it('pauses before the next chunk without losing its receipt', fakeAsync(() => {
    component.batch = { id: 'batch' };
    http.post.and.returnValue(of({ id: 'batch', rows: [{ status: 'PENDING' }, { status: 'COMPLETED' }] }));
    component.process();
    component.pause();
    tick(500);
    expect(http.post).toHaveBeenCalledTimes(1);
    expect(component.completed).toBe(1);
  }));
  it('does not mistake the maker for the approving checker', () => {
    component.batch = { maker_id: 10, checker_id: 20 };
    expect(component.isMaker).toBe(true);
    expect(component.isChecker).toBe(false);
  });
  it('labels existing customers and flattens company review details', () => {
    expect(component.customerName({ payload: {}, client_id: 52 })).toBe('Existing client 52');
    expect(
      component.reviewFields({ active: false, locale: 'en', clientNonPersonDetails: { incorpNumber: 'ABC' } }),
    ).toEqual([
      { label: 'Active', value: 'No' },
      { label: 'Incorp Number', value: 'ABC' },
    ]);
  });
  it('exports quoted CSV values without interpreting spreadsheet formulas', () => {
    expect(ClientImportComponent.csv([['=1+1', 'a,"b', null]])).toBe('\uFEFF"\'=1+1","a,""b",""');
  });
  it('keeps repeated addresses separate from the customer summary', () => {
    expect(
      component.reviewFields({ firstname: 'Synthetic', address: [{ addressLine1: 'One' }, { addressLine1: 'Two' }] }),
    ).toEqual([{ label: 'Firstname', value: 'Synthetic' }]);
    expect(component.reviewFields({ addressLine1: 'One', locale: 'en' })).toEqual([
      { label: 'Address Line1', value: 'One' },
    ]);
  });
});

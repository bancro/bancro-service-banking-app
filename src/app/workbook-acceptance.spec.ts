import { TestBed } from '@angular/core/testing';
import { DomSanitizer } from '@angular/platform-browser';
import { FormBuilder } from '@angular/forms';
import { of, Subject, throwError } from 'rxjs';
import { DocumentPreviewComponent } from './shared/document-preview.component';
import { NotesTabComponent } from './clients/clients-view/notes-tab/notes-tab.component';
import { DatatableSingleRowComponent } from './shared/tabs/entity-datatable-tab/datatable-single-row/datatable-single-row.component';
import { ActivityTrailComponent } from './activity-trail/activity-trail.component';
import { TransferClientComponent } from './clients/clients-view/client-actions/transfer-client/transfer-client.component';
import { UndoClientTransferComponent } from './clients/clients-view/client-actions/undo-client-transfer/undo-client-transfer.component';
import { AddClientChargeComponent } from './clients/clients-view/client-actions/add-client-charge/add-client-charge.component';
import { CreateClientComponent } from './clients/create-client/create-client.component';
import { KycPartiesComponent } from './clients/clients-view/kyc-parties/kyc-parties.component';

describe('Workbook customer workflow acceptance', () => {
  it('previews PDF and images and releases their browser resources', () => {
    const create = spyOn(URL, 'createObjectURL').and.returnValue('blob:synthetic');
    const revoke = spyOn(URL, 'revokeObjectURL');
    const sanitizer = TestBed.inject(DomSanitizer);
    for (const type of ['application/pdf', 'image/png', 'image/jpeg']) {
      const component = new DocumentPreviewComponent({ blob: new Blob(['synthetic'], { type }) }, {} as any, sanitizer);
      expect(type === 'application/pdf' ? component.pdf : component.image).toBeTruthy();
      component.ngOnDestroy();
    }
    expect(create).toHaveBeenCalledTimes(3);
    expect(revoke).toHaveBeenCalledTimes(3);
    const unsupported = new DocumentPreviewComponent(
      { blob: new Blob(['text'], { type: 'text/html' }) },
      {} as any,
      sanitizer,
    );
    expect(unsupported.image).toBeUndefined();
    expect(unsupported.pdf).toBeNull();
    expect(create).toHaveBeenCalledTimes(3);
  });
  it('opens PDF evidence on the selected party and clears the old image', async () => {
    const component: any = Object.create(KycPartiesComponent.prototype);
    Object.assign(component, {
      selected: { personId: 5 },
      sequence: 1,
      previewLoading: false,
      sanitizer: TestBed.inject(DomSanitizer),
      clients: {
        downloadClientDocument: jasmine.createSpy().and.returnValue(of(new Blob(['pdf'], { type: 'application/pdf' }))),
      },
    });
    spyOn(URL, 'createObjectURL').and.returnValue('blob:party');
    const revoke = spyOn(URL, 'revokeObjectURL');
    await component.viewEvidence({ id: 12 });
    expect(component.clients.downloadClientDocument).toHaveBeenCalledWith('5', '12');
    expect(component.pdfPreview).toBeTruthy();
    expect(component.previewLoading).toBe(false);
    component.clearPreview();
    expect(component.pdfPreview).toBeNull();
    expect(revoke).toHaveBeenCalledWith('blob:party');
  });
  it('normalizes create and edit note payloads without changing internal spacing', () => {
    const api: any = {
      createClientNote: jasmine.createSpy().and.returnValue(of({ resourceId: 4 })),
      editClientNote: jasmine.createSpy().and.returnValue(of({})),
    };
    const component = new NotesTabComponent(
      { parent: { snapshot: { params: { clientId: '5' } } }, data: of({ clientNotes: [] }) } as any,
      api,
      { getCredentials: () => ({ username: 'synthetic' }) } as any,
    );
    component.addNote({ note: '  Keep  internal spacing  ' }).subscribe();
    expect(api.createClientNote).toHaveBeenCalledWith('5', { note: 'Keep  internal spacing' });
    component.editNote('4', { note: '  Corrected note  ' }, 0);
    expect(api.editClientNote).toHaveBeenCalledWith('5', '4', { note: 'Corrected note' });
    expect(component.entityNotes[0].note).toBe('Corrected note');
  });
  it('clears stale custom-form success when switching records', () => {
    const component = new DatatableSingleRowComponent(
      {} as any,
      {} as any,
      { filterSystemColumns: (columns: any) => columns } as any,
      {} as any,
    );
    component.message = 'Saved previous customer';
    component.dataObject = { columnHeaders: [{ name: 'New field' }] };
    component.ngOnChanges();
    expect(component.message).toBe('');
    expect(component.displayColumns[0].name).toBe('New field');
    component.ngOnDestroy();
  });
  it('applies dashboard activity context to both totals and rows', () => {
    const service: any = {
      summary: jasmine.createSpy().and.returnValue(of({})),
      searchPage: jasmine.createSpy().and.returnValue(of({ totalFilteredRecords: 0, pageItems: [] })),
    };
    const component = new ActivityTrailComponent(new FormBuilder(), service, {
      snapshot: {
        queryParams: { entityType: 'CLIENT', entityId: '5', transactionReference: 'test-ref', username: 'ignored' },
      },
    } as any);
    component.ngOnInit();
    expect(service.summary.calls.mostRecent().args[0]).toEqual(
      jasmine.objectContaining({ entityType: 'CLIENT', entityId: '5', transactionReference: 'test-ref', username: '' }),
    );
    expect(service.searchPage.calls.mostRecent().args[0]).toEqual(service.summary.calls.mostRecent().args[0]);
    component.ngOnDestroy();
  });
  it('rejects transfer before activation without sending a command, permits a corrected date', () => {
    const api: any = { executeClientCommand: jasmine.createSpy().and.returnValue(of({})) };
    const route: any = {
      data: of({ clientActionData: [] }),
      parent: { snapshot: { params: { clientId: 5 }, data: { clientViewData: { activationDate: [2026, 11, 1] } } } },
    };
    const component = new TransferClientComponent(
      new FormBuilder(),
      api,
      { formatDate: () => '02 November 2026' } as any,
      route,
      { navigate: () => {} } as any,
      { businessDate: new Date(2026, 11, 29), language: { code: 'en' }, dateFormat: 'dd MMMM yyyy' } as any,
    );
    component.ngOnInit();
    component.transferClientForm.patchValue({ destinationOfficeId: 2, transferDate: new Date(2026, 9, 31) });
    component.submit();
    expect(api.executeClientCommand).not.toHaveBeenCalled();
    component.transferClientForm.patchValue({ transferDate: new Date(2026, 10, 2) });
    component.submit();
    expect(api.executeClientCommand).toHaveBeenCalledTimes(1);
  });
  it('does not turn absent undo-transfer dates into 1970 and handles API date arrays', () => {
    for (const date of [null, [2026, 11, 2]]) {
      const component: any = Object.create(UndoClientTransferComponent.prototype);
      component.formBuilder = new FormBuilder();
      component.transferDate = date;
      component.createUndoClientTransferForm();
      const value = component.undoClientTransferForm.getRawValue().transferDate;
      if (!date) {
        expect(value).toBeNull();
      } else {
        expect(value.getFullYear()).toBe(2026);
        expect(value.getMonth()).toBe(10);
        expect(value.getDate()).toBe(2);
      }
    }
  });
  it('rejects negative charge amounts before creating a charge', () => {
    const component: any = Object.create(AddClientChargeComponent.prototype);
    component.formBuilder = new FormBuilder();
    component.clientsService = { createClientCharge: jasmine.createSpy() };
    component.createClientsChargeForm();
    component.clientChargeForm.patchValue({ chargeId: 3, amount: -1 });
    component.submit();
    expect(component.clientsService.createClientCharge).not.toHaveBeenCalled();
    expect(component.clientChargeForm.get('amount').hasError('min')).toBe(true);
  });
  it('discards only the selected draft revision and preserves a failed draft', () => {
    const component: any = Object.create(CreateClientComponent.prototype);
    const response = new Subject<any>();
    Object.assign(component, {
      discardChoice: { id: 7, revision: 2 },
      draftId: 7,
      destroyed: new Subject<void>(),
      drafts: { discard: jasmine.createSpy().and.returnValue(response) },
      refreshDrafts: jasmine.createSpy(),
    });
    component.discardDraft();
    component.discardDraft();
    expect(component.drafts.discard).toHaveBeenCalledTimes(1);
    expect(component.drafts.discard).toHaveBeenCalledWith(7, 2);
    response.error(new Error('stale revision'));
    expect(component.draftId).toBe(7);
    expect(component.discardChoice.id).toBe(7);
    expect(component.draftBusy).toBe(false);
    component.drafts.discard.and.returnValue(of({}));
    component.discardDraft();
    expect(component.draftId).toBeUndefined();
    expect(component.refreshDrafts).toHaveBeenCalledTimes(1);
  });
});

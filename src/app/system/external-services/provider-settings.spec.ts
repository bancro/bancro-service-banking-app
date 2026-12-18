import { fakeAsync, tick } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { ProviderSettingsDirective } from './provider-settings.directive';
import { SMSComponent } from './sms/sms.component';
import { EditSMSComponent } from './sms/edit-sms/edit-sms.component';
import { AmazonS3Component } from './amazon-s3/amazon-s3.component';
import { EditAmazonS3Component } from './amazon-s3/edit-amazon-s3/edit-amazon-s3.component';
import { NotificationComponent } from './notification/notification.component';
import { EditNotificationComponent } from './notification/edit-notification/edit-notification.component';
describe('Provider settings', () => {
  let c: ProviderSettingsDirective;
  let service: any;
  let router: any;
  let dialog: any;
  let grants: string[];
  let read: Subject<any>;
  let write: Subject<any>;
  let close: Subject<any>;
  beforeEach(() => {
    read = new Subject();
    write = new Subject();
    close = new Subject();
    grants = ['ALL_FUNCTIONS'];
    service = {
      getExternalConfiguration: jasmine.createSpy().and.returnValue(read),
      updateExternalConfiguration: jasmine.createSpy().and.returnValue(write),
    };
    router = { navigate: jasmine.createSpy() };
    dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => close, close: jasmine.createSpy() }) };
  });
  afterEach(() => c?.ngOnDestroy());
  function setup(kind: string = 'SMS', edit: boolean = true) {
    const args: [any, any, any, any, any] = [
      service,
      router,
      {},
      { getCredentials: () => ({ permissions: grants }) },
      dialog,
    ];
    c =
      kind === 'SMS'
        ? edit
          ? new EditSMSComponent(...args)
          : new SMSComponent(...args)
        : kind === 'S3'
        ? edit
          ? new EditAmazonS3Component(...args)
          : new AmazonS3Component(...args)
        : edit
        ? new EditNotificationComponent(...args)
        : new NotificationComponent(...args);
    c.ngOnInit();
  }
  function load() {
    read.next(
      c.schema
        .map(([name, label, type]) => ({
          name,
          value:
            type === 'secret'
              ? 'XXXX'
              : type === 'host'
              ? 'localhost'
              : type === 'port'
              ? '8080'
              : type === 'path'
              ? 'gateway'
              : type === 'bucket'
              ? 'local-test-bucket'
              : 'https://example.invalid/push',
        }))
        .reverse(),
    );
    read.complete();
  }
  function draft() {
    setup();
    load();
    c.fields.find((f) => f.name === 'port_number').value = '8081';
  }
  function confirm() {
    c.review({} as any);
    close.next(true);
  }
  it('loads all six wrappers with the correct service', () => {
    for (const kind of ['SMS', 'S3', 'NOTIFICATION']) {
      for (const edit of [true, false]) {
        read = new Subject();
        service.getExternalConfiguration.and.returnValue(read);
        setup(kind, edit);
        load();
        expect(c.kind).toBe(kind as any);
        expect(c.edit).toBe(edit);
        expect(c.valid).toBe(true);
        c.ngOnDestroy();
      }
    }
  });
  it('maps shuffled fields by name', () => {
    setup();
    load();
    expect(c.fields.find((f) => f.name === 'host_name').value).toBe('localhost');
    expect(c.fields.find((f) => f.name === 'port_number').value).toBe('8080');
  });
  it('does not prefill or expose a stored secret', () => {
    setup('S3');
    read.next(
      c.schema.map(([name, label, type]) => ({
        name,
        value: type === 'secret' ? 'sensitive-local-value' : 'local-test-bucket',
      })),
    );
    expect(JSON.stringify(c.fields)).not.toContain('sensitive-local-value');
    expect(c.showValue(c.fields[1])).toBe('Configured · hidden');
  });
  it('keeps stored secrets out of unrelated updates', () => {
    draft();
    confirm();
    expect(service.updateExternalConfiguration).toHaveBeenCalledWith('SMS', { port_number: '8081' });
  });
  it('includes only an explicitly replaced secret', () => {
    setup();
    load();
    c.fields.find((f) => f.type === 'secret').value = 'synthetic-test-key';
    confirm();
    expect(service.updateExternalConfiguration).toHaveBeenCalledWith('SMS', { tenant_app_key: 'synthetic-test-key' });
  });
  it('rejects a masked placeholder as a new key', () => {
    setup();
    load();
    c.fields.find((f) => f.type === 'secret').value = 'XXXX';
    expect(c.valid).toBe(false);
  });
  it('requires a key when none is stored', () => {
    setup();
    load();
    const field = c.fields.find((f) => f.type === 'secret');
    field.stored = false;
    expect(c.fieldError(field)).toContain('provider key');
  });
  it('rejects duplicate metadata names', () => {
    setup();
    read.next([
      { name: 'host_name', value: 'a' },
      { name: 'host_name', value: 'b' },
    ]);
    expect(c.loaded).toBe(false);
    expect(c.error).toContain('unreadable');
  });
  it('rejects incomplete settings instead of creating misbound fields', () => {
    setup();
    read.next([{ name: 'host_name', value: 'a' }]);
    expect(c.loaded).toBe(false);
    expect(c.fields.length).toBe(0);
  });
  it('handles unavailable provider configuration', () => {
    setup();
    read.error({ status: 403 });
    expect(c.error).toContain('could not be loaded');
    expect(c.loaded).toBe(false);
  });
  it('bounds numeric ports', () => {
    setup();
    load();
    const field = c.fields.find((f) => f.type === 'port');
    for (const v of ['0', '65536', '1.5', 'abc']) {
      field.value = v;
      expect(c.fieldError(field)).not.toBe('');
    }
  });
  it('rejects hosts containing a protocol or path', () => {
    setup();
    load();
    const field = c.fields.find((f) => f.type === 'host');
    field.value = 'http://example.invalid/path';
    expect(c.fieldError(field)).not.toBe('');
  });
  it('accepts backend relative gateway paths', () => {
    setup();
    load();
    const field = c.fields.find((f) => f.type === 'path');
    for (const v of ['gateway', '/gateway', '/']) {
      field.value = v;
      expect(c.fieldError(field)).toBe('');
    }
  });
  it('validates bucket names', () => {
    setup('S3');
    load();
    const field = c.fields.find((f) => f.type === 'bucket');
    for (const v of ['UPPER', 'a', '127.0.0.1', 'a..b']) {
      field.value = v;
      expect(c.fieldError(field)).not.toBe('');
    }
  });
  it('rejects executable endpoint schemes and embedded credentials', () => {
    setup('NOTIFICATION');
    load();
    const field = c.fields.find((f) => f.type === 'url');
    for (const v of ['javascript:alert(1)', 'https://user:password@example.invalid/']) {
      field.value = v;
      expect(c.fieldError(field)).not.toBe('');
    }
  });
  it('requires actual update permission', () => {
    grants = ['READ_EXTERNALSERVICES'];
    draft();
    confirm();
    expect(service.updateExternalConfiguration).not.toHaveBeenCalled();
  });
  it('cannot submit from a detail screen', () => {
    setup('SMS', false);
    load();
    c.fields[0].value = 'another-host';
    confirm();
    expect(service.updateExternalConfiguration).not.toHaveBeenCalled();
  });
  it('does not submit unchanged fields', () => {
    setup();
    load();
    confirm();
    expect(service.updateExternalConfiguration).not.toHaveBeenCalled();
  });
  it('rechecks permissions after review', () => {
    draft();
    c.review({} as any);
    grants = [];
    close.next(true);
    expect(service.updateExternalConfiguration).not.toHaveBeenCalled();
  });
  it('rejects a changed draft after review', () => {
    draft();
    c.review({} as any);
    c.fields[0].value = 'new-host';
    close.next(true);
    expect(service.updateExternalConfiguration).not.toHaveBeenCalled();
  });
  it('keeps draft after review Cancel', () => {
    draft();
    c.review({} as any);
    close.next(false);
    expect(c.changes.length).toBe(1);
    expect(service.updateExternalConfiguration).not.toHaveBeenCalled();
  });
  it('blocks duplicate submissions', () => {
    draft();
    c.review({} as any);
    c.review({} as any);
    close.next(true);
    close.next(true);
    expect(dialog.open).toHaveBeenCalledTimes(1);
    expect(service.updateExternalConfiguration).toHaveBeenCalledTimes(1);
  });
  it('keeps the original snapshot until readback', () => {
    draft();
    confirm();
    write.next({});
    expect(c.notice).toContain('Reload');
    expect(c.fields.find((f) => f.type === 'port').original).toBe('8080');
  });
  it('distinguishes queued approval', () => {
    draft();
    confirm();
    write.next({ commandId: 20 });
    expect(c.notice).toContain('approval');
  });
  it('retains rejected draft', () => {
    draft();
    confirm();
    write.error({ status: 400 });
    expect(c.error).toContain('rejected');
    expect(c.uncertain).toBe(false);
    expect(c.changes.length).toBe(1);
  });
  it('requires readback after network failure', () => {
    draft();
    confirm();
    write.error({ status: 0 });
    expect(c.uncertain).toBe(true);
    confirm();
    expect(service.updateExternalConfiguration).toHaveBeenCalledTimes(1);
  });
  it('times out without claiming success', fakeAsync(() => {
    draft();
    confirm();
    tick(30001);
    expect(c.uncertain).toBe(true);
    expect(c.pending).toBe(false);
  }));
  it('does not discard ordinary unsaved fields on reload', () => {
    draft();
    c.load();
    expect(service.getExternalConfiguration).toHaveBeenCalledTimes(1);
  });
  it('does not navigate away while saving', () => {
    draft();
    confirm();
    c.cancel();
    expect(router.navigate).not.toHaveBeenCalled();
  });
  it('teardown clears typed keys and cancels stale review', () => {
    draft();
    c.fields.find((f) => f.type === 'secret').value = 'synthetic-key';
    c.review({} as any);
    c.ngOnDestroy();
    close.next(true);
    expect(c.fields.find((f) => f.type === 'secret').value).toBe('');
    expect(service.updateExternalConfiguration).not.toHaveBeenCalled();
  });
});

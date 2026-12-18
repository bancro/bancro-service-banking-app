import { DatePipe } from '@angular/common';
import { FormBuilder } from '@angular/forms';
import { of, Subject, throwError } from 'rxjs';
import { Dates } from 'app/core/utils/dates';
import { CreateTaxComponentComponent } from './manage-tax-components/create-tax-component/create-tax-component.component';
import { EditTaxComponentComponent } from './manage-tax-components/edit-tax-component/edit-tax-component.component';
import { CreateTaxGroupComponent } from './manage-tax-groups/create-tax-group/create-tax-group.component';
import { EditTaxGroupComponent } from './manage-tax-groups/edit-tax-group/edit-tax-group.component';
import { CreateRangeComponent } from './manage-delinquency-buckets/delinquency-range/create-range/create-range.component';
import { EditBucketComponent } from './manage-delinquency-buckets/delinquency-bucket/edit-bucket/edit-bucket.component';
import { ManageTaxComponentsComponent } from './manage-tax-components/manage-tax-components.component';

describe('Product configuration forms', () => {
  const builder = new FormBuilder();
  const dates = new Dates(new DatePipe('en'));
  const settings: any = {
    language: { code: 'en' },
    dateFormat: 'dd MMMM yyyy',
    minAllowedDate: new Date(2000, 0, 1),
    maxAllowedDate: new Date(2100, 0, 1),
  };
  const route = (data: any): any => ({ data: of(data) });
  const router = (): any => jasmine.createSpyObj('router', ['navigate']);
  const template = {
    glAccountTypeOptions: [{ id: 1 }, { id: 2 }],
    glAccountOptions: { assetAccountOptions: [{ id: 11 }], liabilityAccountOptions: [{ id: 22 }] },
  };

  it('clears a tax account when its type changes and removes its requirement when cleared', () => {
    const component = new CreateTaxComponentComponent(
      builder,
      {} as any,
      route({ taxComponentTemplate: template }),
      router(),
      dates,
      settings,
    );
    component.ngOnInit();
    component.taxComponentForm.patchValue({ debitAccountType: 1 });
    component.taxComponentForm.patchValue({ debitAcountId: 11 });
    component.taxComponentForm.patchValue({ debitAccountType: 2 });
    expect(component.taxComponentForm.value.debitAcountId).toBe('');
    expect(component.taxComponentForm.get('debitAcountId').invalid).toBe(true);
    expect(component.debitAccountData).toEqual([{ id: 22 }]);
    component.taxComponentForm.patchValue({ debitAccountType: '' });
    expect(component.taxComponentForm.contains('debitAcountId')).toBe(false);
  });

  it('opens a tax component without an optional credit account', () => {
    const component = new EditTaxComponentComponent(
      builder,
      {} as any,
      route({ taxComponent: { id: 2, name: 'No GL mapping', percentage: 5 } }),
      router(),
      dates,
      settings,
    );
    expect(() => component.ngOnInit()).not.toThrow();
    expect(component.taxComponentForm.get('creditAccount').value).toBe('Not assigned');
  });

  it('blocks invalid and duplicate range submissions, retains an error draft and allows retry', () => {
    const response = new Subject<any>();
    const service = jasmine.createSpyObj('service', ['createDelinquencyRange']);
    service.createDelinquencyRange.and.returnValue(response);
    const nav = router();
    const component = new CreateRangeComponent(builder, service, route({}), nav, settings);
    component.ngOnInit();
    component.submit();
    expect(service.createDelinquencyRange).not.toHaveBeenCalled();
    component.delinquencyRangeForm.patchValue({ classification: 'Review', minimumAgeDays: 30, maximumAgeDays: 10 });
    expect(component.delinquencyRangeForm.hasError('rangeOrder')).toBe(true);
    component.submit();
    expect(service.createDelinquencyRange).not.toHaveBeenCalled();
    component.delinquencyRangeForm.patchValue({ maximumAgeDays: '' });
    component.submit();
    component.submit();
    expect(service.createDelinquencyRange).toHaveBeenCalledTimes(1);
    response.error({ status: 400, error: { message: 'Please retry' } });
    expect(component.saveError).toContain('Please retry');
    expect(component.saving).toBe(false);
    expect(component.delinquencyRangeForm.value.minimumAgeDays).toBe(30);
    service.createDelinquencyRange.and.returnValue(of({ resourceId: 10 }));
    component.submit();
    expect(nav.navigate).toHaveBeenCalled();
  });

  [false, true].forEach((edit) => {
    it('retains tax group dates and row metadata after a failed ' + (edit ? 'edit' : 'create'), () => {
      const method = edit ? 'updateTaxGroup' : 'createTaxGroup';
      const service = jasmine.createSpyObj('service', [method]);
      service[method].and.returnValue(throwError({ status: 400, error: { message: 'Retry later' } }));
      const data: any = edit
        ? { taxGroup: { id: 4, name: 'Review group', taxComponents: [], taxAssociations: [] } }
        : { taxGroupTemplate: { taxComponents: [] } };
      const component = edit
        ? new EditTaxGroupComponent(builder, service, route(data), router(), dates, {} as any, settings)
        : new CreateTaxGroupComponent(builder, service, route(data), router(), dates, {} as any, settings);
      component.ngOnInit();
      component.taxGroupForm.patchValue({ name: 'Review group' });
      const start = new Date(2026, 11, 5);
      const row: any = { taxComponentId: 8, startDate: start, isNew: true };
      component.taxComponentsDataSource = [row];
      component.submit();
      component.submit();
      expect(row.startDate).toBe(start);
      expect(row.isNew).toBe(true);
      expect(component.saveError).toContain('Retry later');
      expect(service[method]).toHaveBeenCalledTimes(2);
      const payload = service[method].calls.mostRecent().args[edit ? 1 : 0];
      expect(payload.taxComponents[0].startDate).toBe('05 December 2026');
    });
  });

  it('requires a range selection and excludes an added range from subsequent choices', () => {
    const dialog = jasmine.createSpyObj('dialog', ['open']);
    const closed = new Subject<any>();
    dialog.open.and.returnValue({ afterClosed: () => closed });
    const component = new EditBucketComponent(
      builder,
      {} as any,
      router(),
      route({
        delinquencyRanges: [
          { id: 1, minimumAgeDays: 1 },
          { id: 2, minimumAgeDays: 30 },
        ],
        delinquencyBucket: { id: 4, name: 'Review', ranges: [{ id: 1 }] },
      }),
      dialog,
    );
    component.ngOnInit();
    component.addDelinquencyRange();
    expect(dialog.open.calls.mostRecent().args[1].data.formfields[0].required).toBe(true);
    closed.next({ data: { value: { rangeId: 2 } } });
    closed.next({ data: { value: { rangeId: 2 } } });
    expect(component.delinquencyRangesIds).toEqual([1, 2]);
    expect(component.rangesDataSource.length).toBe(2);
    component.addDelinquencyRange();
    expect(dialog.open.calls.mostRecent().args[1].data.formfields[0].options.data).toEqual([]);
    closed.next(undefined);
    expect(component.rangesDataSource.length).toBe(2);
  });

  it('returns to page one when a directory filter changes', () => {
    const component = new ManageTaxComponentsComponent(
      route({ taxComponents: [{ id: 1, name: 'Review', percentage: 5 }] }),
    );
    component.ngOnInit();
    const paginator: any = jasmine.createSpyObj('paginator', ['firstPage']);
    paginator.page = new Subject<any>();
    paginator.initialized = of(undefined);
    paginator.pageIndex = 0;
    paginator.pageSize = 10;
    component.dataSource.paginator = paginator;
    component.applyFilter(' REVIEW ');
    expect(component.dataSource.filter).toBe('review');
    expect(paginator.firstPage).toHaveBeenCalledTimes(1);
  });
});

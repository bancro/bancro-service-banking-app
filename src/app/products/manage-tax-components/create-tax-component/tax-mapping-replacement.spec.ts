import { UntypedFormBuilder } from '@angular/forms';
import { EMPTY, of, Subject, throwError } from 'rxjs';
import { EditTaxGroupComponent } from '../../manage-tax-groups/edit-tax-group/edit-tax-group.component';
import { CreateTaxComponentComponent } from './create-tax-component.component';

describe('Tax mapping replacement', () => {
  const original = {
    id: 12,
    name: 'WHT payable',
    percentage: 10,
    creditAccountType: { id: 2 },
    creditAccount: { id: 99 },
    startDate: [2026, 12, 1],
  };
  let service: any;
  const make = (source = of(original)) => {
    service = {
      getTaxComponent: jasmine.createSpy().and.returnValue(source),
      createTaxComponent: jasmine.createSpy().and.returnValue(of({ resourceId: 13 })),
      updateTaxComponent: jasmine.createSpy(),
    };
    const c = new CreateTaxComponentComponent(
      new UntypedFormBuilder(),
      service,
      {
        data: of({
          taxComponentTemplate: {
            glAccountTypeOptions: [],
            glAccountOptions: {
              assetAccountOptions: [{ id: 98 }],
              liabilityAccountOptions: [{ id: 99 }],
            },
          },
        }),
        snapshot: { queryParamMap: { get: () => '12' } },
      } as any,
      { navigate: jasmine.createSpy() } as any,
      { formatDate: () => '2026-12-03' } as any,
      { language: { code: 'en' }, dateFormat: 'yyyy-MM-dd' } as any,
    );
    c.ngOnInit();
    return c;
  };
  it('copies rate and mappings into a new component and requires a fresh effective date', () => {
    const c = make();
    expect(c.replacementSource).toBe('WHT payable');
    expect(c.taxComponentForm.value.creditAcountId).toBe(99);
    expect(c.taxComponentForm.value.creditAccountType).toBe(2);
    expect(c.taxComponentForm.controls.startDate.hasError('required')).toBe(true);
    expect(original.name).toBe('WHT payable');
    c.ngOnDestroy();
  });
  it('clears the prior ledger when the new account type changes', () => {
    const c = make();
    c.taxComponentForm.controls.creditAccountType.setValue(1);
    expect(c.taxComponentForm.controls.creditAcountId.value).toBe('');
    expect(c.creditAccountData).toEqual([{ id: 98 }]);
    c.ngOnDestroy();
  });
  it('creates a new ID and never updates the historical component', () => {
    const c = make();
    c.taxComponentForm.controls.startDate.setValue(new Date(2026, 11, 3));
    c.submit();
    expect(service.createTaxComponent).toHaveBeenCalled();
    expect(service.createTaxComponent.calls.mostRecent().args[0].creditAcountId).toBe(99);
    expect(service.updateTaxComponent).not.toHaveBeenCalled();
    expect(original.creditAccount.id).toBe(99);
    c.ngOnDestroy();
  });
  it('blocks submit while source mapping is loading and cancels on leave', () => {
    const pending = new Subject<any>();
    const c = make(pending);
    expect(c.loadingSource).toBe(true);
    c.submit();
    expect(service.createTaxComponent).not.toHaveBeenCalled();
    c.ngOnDestroy();
    expect(pending.observers.length).toBe(0);
  });
  it('reports source-load failure without modifying a component', () => {
    const c = make(throwError(() => ({ status: 403 })));
    expect(c.saveError).toContain('unable to load');
    expect(c.loadingSource).toBe(false);
    expect(service.updateTaxComponent).not.toHaveBeenCalled();
    c.ngOnDestroy();
  });
});

describe('Tax-group effective-date review', () => {
  it('shows end dates and retains the recorded date when reopening an association', () => {
    const ended = new Date(2026, 11, 3);
    const dialog = { open: jasmine.createSpy().and.returnValue({ afterClosed: () => EMPTY }) };
    const c = new EditTaxGroupComponent(
      new UntypedFormBuilder(),
      {} as any,
      { data: of({ taxGroup: { name: 'WHT', taxComponents: [], taxAssociations: [] } }) } as any,
      {} as any,
      {} as any,
      dialog as any,
      {} as any,
    );
    c.ngOnInit();
    c.editTaxGroup({ taxComponentId: 12, startDate: new Date(2026, 11, 1), endDate: ended, isNew: false }, 0);
    const fields = dialog.open.calls.mostRecent().args[1].data.formfields;
    expect(c.displayedColumns).toContain('endDate');
    expect(fields.find((field: any) => field.controlName === 'endDate').value).toBe(ended);
  });
});

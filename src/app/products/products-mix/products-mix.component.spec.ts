import { of } from 'rxjs';
import { ProductsMixComponent } from './products-mix.component';

describe('Product mix directory', () => {
  it('does not display the options-only API template as a saved product mix', () => {
    const component = new ProductsMixComponent({
      data: of({ products: [{ restrictedProducts: [], allowedProducts: [] }] }),
    } as any);
    component.ngOnInit();
    expect(component.dataSource.data).toEqual([]);
  });
  it('retains persisted rules and their product navigation identifiers', () => {
    const saved = { productId: 7, productName: 'Lending product', restrictedProducts: [] as unknown[] };
    const component = new ProductsMixComponent({ data: of({ products: [saved, { productId: null }] }) } as any);
    component.ngOnInit();
    expect(component.dataSource.data).toEqual([saved]);
    component.applyFilter('LENDING');
    expect(component.dataSource.filteredData).toEqual([saved]);
  });
});

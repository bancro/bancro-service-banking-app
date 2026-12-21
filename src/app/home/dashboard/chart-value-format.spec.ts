import { chartValueLabel } from './chart-value-format';
describe('Dashboard chart amount presentation', () => {
  it('groups currency values without changing the underlying data', () => {
    const data = { labels: ['Collected'], datasets: [{ data: [1234567.5] }] };
    expect(chartValueLabel({ index: 0, datasetIndex: 0 }, data)).toBe('Collected: 1,234,567.50');
    expect(data.datasets[0].data[0]).toBe(1234567.5);
  });
  it('formats counts with no decimals and does not turn missing data into zero', () => {
    expect(chartValueLabel({ index: 0, datasetIndex: 0 }, { datasets: [{ label: 'Clients', data: [1234] }] }, 0)).toBe(
      'Clients: 1,234',
    );
    expect(chartValueLabel({ index: 0, datasetIndex: 0 }, { labels: ['Pending'], datasets: [{ data: [null] }] })).toBe(
      'Pending: Unavailable',
    );
  });
});

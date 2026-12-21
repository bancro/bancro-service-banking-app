/** Chart.js v3 alpha callback: format values while leaving chart data numeric. */
export function chartValueLabel(item: any, data: any, fractionDigits: number = 2): string {
  const dataset = data?.datasets?.[item.datasetIndex];
  const value = dataset?.data?.[item.index];
  const label = dataset?.label || data?.labels?.[item.index] || '';
  const numeric =
    typeof value === 'number' ? value : typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN;
  const formatted = Number.isFinite(numeric)
    ? numeric.toLocaleString('en-NG', { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits })
    : 'Unavailable';
  return label ? label + ': ' + formatted : formatted;
}

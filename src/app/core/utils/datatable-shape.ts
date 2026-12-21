/** A multi-row custom table has its own row id, independent of column ordering. */
export function isMultiRowDatatable(data: any): boolean {
  return (
    Array.isArray(data?.columnHeaders) &&
    data.columnHeaders.some(
      (column: any) => typeof column?.columnName === 'string' && column.columnName.toLowerCase() === 'id',
    )
  );
}

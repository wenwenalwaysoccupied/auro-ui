import type { TableColumn, TableRow, TableSort } from '../components/shared.js';

export function sortRows(
  rows: TableRow[],
  columns: TableColumn[],
  sort: TableSort | null | undefined,
): TableRow[] {
  const column = columns.find((column) => column.key === sort?.key && column.sortable);
  if (!sort || !column) return rows;
  const compare =
    column.compare ??
    ((left: TableRow, right: TableRow) => {
      const a = left[column.key];
      const b = right[column.key];
      // Missing values stay at the end in either direction.
      return typeof a === 'number' && typeof b === 'number'
        ? a - b
        : String(a ?? '').localeCompare(String(b ?? ''), 'zh-CN', { numeric: true });
    });
  return [...rows].sort((a, b) => {
    if (a[column.key] == null) return b[column.key] == null ? 0 : 1;
    if (b[column.key] == null) return -1;
    return compare(a, b) * (sort.direction === 'ascending' ? 1 : -1);
  });
}

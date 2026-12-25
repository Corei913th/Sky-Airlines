import type { ColumnDef, RowData } from '@tanstack/react-table';
import { DataTable } from '@/components/data-table/data-table';
import { DataTableToolbar } from '@/components/data-table/data-table-toolbar';
import { useDataTable } from '@/hooks/use-data-table';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { cn } from '@/lib/utils';
import { DEFAULT_PER_PAGE } from './use-list-params';

type ListTableProps<TRow extends RowData> = Readonly<{
  columns: ColumnDef<DataTableFeatures, TRow>[];
  rows: TRow[];
  total: number;
  perPage: number;
  stale: boolean;
}>;

/** The starter's data table over one page the server has already filtered and sorted. */
export function ListTable<TRow extends RowData>({
  columns,
  rows,
  total,
  perPage,
  stale,
}: ListTableProps<TRow>) {
  const { table } = useDataTable({
    data: rows,
    columns,
    rowCount: total,
    pageCount: Math.ceil(total / perPage),
    debounceMs: 400,
    enableMultiSort: false,
    // The row's action stays in view however far the table scrolls sideways.
    initialState: {
      pagination: { pageIndex: 0, pageSize: DEFAULT_PER_PAGE },
      columnPinning: { start: [], end: ['actions'] },
    },
  });

  return (
    <DataTable table={table} className={cn('transition-opacity', stale && 'opacity-60')}>
      <DataTableToolbar table={table} />
    </DataTable>
  );
}

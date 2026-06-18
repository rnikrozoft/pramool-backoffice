"use client";

import { ReactNode, useMemo } from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  PaginationState,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";

import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DataTablePagination } from "@/components/data-table/data-table-pagination";
import { cn } from "@/lib/utils";

type DataTableProps<TData> = {
  columns: ColumnDef<TData, unknown>[];
  data: TData[];
  total: number;
  loading?: boolean;
  search?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  hideSearch?: boolean;
  pagination: PaginationState;
  onPaginationChange: (updater: PaginationState | ((old: PaginationState) => PaginationState)) => void;
  sorting: SortingState;
  onSortingChange: (updater: SortingState | ((old: SortingState) => SortingState)) => void;
  manualPagination?: boolean;
  manualSorting?: boolean;
  emptyMessage?: string;
  footer?: ReactNode;
  toolbar?: ReactNode;
  getRowId?: (row: TData) => string;
  onRowClick?: (row: TData) => void;
  rowClassName?: (row: TData) => string | undefined;
};

export function DataTable<TData>({
  columns,
  data,
  total,
  loading = false,
  search = "",
  onSearchChange,
  searchPlaceholder = "ค้นหา...",
  hideSearch = false,
  pagination,
  onPaginationChange,
  sorting,
  onSortingChange,
  manualPagination = true,
  manualSorting = true,
  emptyMessage = "ไม่พบข้อมูล",
  footer,
  toolbar,
  getRowId,
  onRowClick,
  rowClassName,
}: DataTableProps<TData>) {
  const pageCount = useMemo(
    () => Math.max(1, Math.ceil(total / pagination.pageSize) || 1),
    [total, pagination.pageSize],
  );

  const table = useReactTable({
    data,
    columns,
    pageCount,
    state: { pagination, sorting },
    onPaginationChange,
    onSortingChange,
    getCoreRowModel: getCoreRowModel(),
    manualPagination,
    manualSorting,
    getRowId: getRowId ? (row) => getRowId(row) : undefined,
  });

  const showToolbar = !hideSearch || toolbar;

  return (
    <div className="overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm">
      {showToolbar ? (
        <div className="flex flex-col gap-3 border-b px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          {!hideSearch && onSearchChange ? (
            <div className="w-full sm:max-w-xs">
              <Input
                placeholder={searchPlaceholder}
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
              />
            </div>
          ) : (
            <div />
          )}
          {toolbar}
        </div>
      ) : null}

      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}>
                  {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                className={cn(onRowClick && "cursor-pointer", rowClassName?.(row.original))}
                onClick={onRowClick ? () => onRowClick(row.original) : undefined}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                {loading ? "กำลังโหลด..." : emptyMessage}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
        {footer ? <tfoot>{footer}</tfoot> : null}
      </Table>

      <DataTablePagination table={table} total={total} loading={loading} />
    </div>
  );
}

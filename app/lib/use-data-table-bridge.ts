"use client";

import type { PaginationState, SortingState } from "@tanstack/react-table";

import type { useClientTable } from "@/app/lib/use-client-table";
import type { useServerTable } from "@/app/lib/use-server-table";

type TableState = ReturnType<typeof useServerTable> | ReturnType<typeof useClientTable>;

export function useDataTableBridge(table: TableState) {
  const pagination: PaginationState = {
    pageIndex: Math.floor(table.offset / table.limit),
    pageSize: table.limit,
  };

  const sorting: SortingState = table.sortKey
    ? [{ id: table.sortKey, desc: table.sortOrder === "desc" }]
    : [];

  function onPaginationChange(updater: PaginationState | ((old: PaginationState) => PaginationState)) {
    const next = typeof updater === "function" ? updater(pagination) : updater;
    if (next.pageSize !== pagination.pageSize) {
      table.onLimitChange(next.pageSize);
    }
    table.setOffset(next.pageIndex * next.pageSize);
  }

  function onSortingChange(updater: SortingState | ((old: SortingState) => SortingState)) {
    const next = typeof updater === "function" ? updater(sorting) : updater;
    if (next.length === 0) return;
    table.onSort(next[0].id);
  }

  return { pagination, sorting, onPaginationChange, onSortingChange };
}

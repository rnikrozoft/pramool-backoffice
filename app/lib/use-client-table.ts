"use client";

import { useMemo } from "react";
import { paginateItems } from "@/app/lib/table-pagination";
import { filterItems, sortItems, type SortState } from "@/app/lib/table-sort";
import { useServerTable } from "@/app/lib/use-server-table";

export function useClientTable<T>(
  items: T[],
  match: (item: T, q: string) => boolean,
  value: (item: T, key: string) => string | number | null | undefined,
  defaultSort?: SortState
) {
  const table = useServerTable(defaultSort);

  const filtered = useMemo(
    () => filterItems(items, table.query, match),
    [items, table.query, match]
  );
  const sorted = useMemo(
    () => sortItems(filtered, table.sort, value),
    [filtered, table.sort, value]
  );
  const pageItems = useMemo(
    () => paginateItems(sorted, table.offset, table.limit),
    [sorted, table.offset, table.limit]
  );

  return {
    ...table,
    pageItems,
    total: sorted.length,
  };
}

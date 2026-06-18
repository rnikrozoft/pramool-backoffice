"use client";

import { useEffect, useRef, useState } from "react";
import { TABLE_PAGE_SIZE } from "@/app/lib/table-pagination";
import { nextSort, type SortDir, type SortState } from "@/app/lib/table-sort";

const SEARCH_DEBOUNCE_MS = 300;

export function useServerTable(defaultSort?: SortState) {
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [offset, setOffset] = useState(0);
  const [limit, setLimit] = useState(TABLE_PAGE_SIZE);
  const [sort, setSort] = useState<SortState | null>(defaultSort ?? null);
  const skipQueryOffsetReset = useRef(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setQuery(q.trim());
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [q]);

  useEffect(() => {
    if (skipQueryOffsetReset.current) {
      skipQueryOffsetReset.current = false;
      return;
    }
    setOffset(0);
  }, [query]);

  /** ค้นหาทันที (เช่น กด Enter) โดยไม่รอ debounce */
  function onSearchSubmit() {
    setQuery(q.trim());
  }

  function onSort(column: string) {
    setSort(nextSort(sort, column));
    setOffset(0);
  }

  function onLimitChange(next: number) {
    setLimit(next);
    setOffset(0);
  }

  return {
    q,
    setQ,
    query,
    offset,
    setOffset,
    limit,
    sort,
    onSearchSubmit,
    onSort,
    onLimitChange,
    sortKey: sort?.key,
    sortOrder: sort?.dir as SortDir | undefined,
  };
}

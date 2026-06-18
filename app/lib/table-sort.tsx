export type SortDir = "asc" | "desc";
export type SortState = { key: string; dir: SortDir };

export function nextSort(current: SortState | null, key: string): SortState {
  if (current?.key !== key) {
    return { key, dir: "asc" };
  }
  return { key, dir: current.dir === "asc" ? "desc" : "asc" };
}

function compareValues(a: string | number, b: string | number, dir: SortDir) {
  if (typeof a === "number" && typeof b === "number") {
    if (a < b) return dir === "asc" ? -1 : 1;
    if (a > b) return dir === "asc" ? 1 : -1;
    return 0;
  }
  const av = String(a).toLowerCase();
  const bv = String(b).toLowerCase();
  if (av < bv) return dir === "asc" ? -1 : 1;
  if (av > bv) return dir === "asc" ? 1 : -1;
  return 0;
}

export function sortItems<T>(
  items: T[],
  sort: SortState | null,
  getter: (item: T, key: string) => string | number | null | undefined
) {
  if (!sort) return items;
  return [...items].sort((a, b) => {
    const av = getter(a, sort.key) ?? "";
    const bv = getter(b, sort.key) ?? "";
    return compareValues(av as string | number, bv as string | number, sort.dir);
  });
}

export function filterItems<T>(items: T[], query: string, matcher: (item: T, q: string) => boolean) {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  return items.filter((item) => matcher(item, q));
}

export function tableListQuery(
  params: Record<string, string | number | undefined | null>
) {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    sp.set(key, String(value));
  }
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

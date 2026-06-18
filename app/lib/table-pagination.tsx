export const TABLE_PAGE_SIZE = 10;

export function paginateItems<T>(items: T[], offset: number, limit = TABLE_PAGE_SIZE) {
  return items.slice(offset, offset + limit);
}

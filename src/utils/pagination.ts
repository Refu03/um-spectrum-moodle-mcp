export interface PaginatedResult<T> {
  items: T[];
  page: number;
  perPage: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export function paginate<T>(
  items: T[],
  page = 1,
  perPage = 20
): PaginatedResult<T> {
  const safePerPage = Math.max(1, Math.min(100, Math.floor(perPage)));
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePerPage));
  const safePage = Math.max(1, Math.min(totalPages, Math.floor(page)));
  const start = (safePage - 1) * safePerPage;
  const pagedItems = items.slice(start, start + safePerPage);

  return {
    items: pagedItems,
    page: safePage,
    perPage: safePerPage,
    totalItems,
    totalPages,
    hasNextPage: safePage < totalPages,
    hasPreviousPage: safePage > 1,
  };
}

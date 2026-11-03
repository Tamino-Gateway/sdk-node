/** Mesma forma de `src/common/pagination/cursor.ts` (API) — todo endpoint `list()` devolve isto. */
export interface CursorPage<T> {
  data: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface ListParams {
  cursor?: string;
  limit?: number;
}

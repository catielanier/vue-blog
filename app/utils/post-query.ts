import type { PostSort } from "../types/post";

export const POSTS_PER_PAGE = 7;

export interface ArticleFilters {
  page: number;
  search: string;
  sort: PostSort;
}

export function parsePage(value: unknown): number {
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    return 1;
  }

  const page = Number(value);

  return Number.isSafeInteger(page) && page <= 1_000_000 ? page : 1;
}

export function parseSearch(value: unknown): string {
  return typeof value === "string" ? value.trim().slice(0, 100) : "";
}

export function parseSort(value: unknown): PostSort {
  if (value === "oldest" || value === "popular") {
    return value;
  }

  return "newest";
}

export function parseArticleFilters(
  query: Record<string, unknown>,
): ArticleFilters {
  return {
    page: parsePage(query.page),
    search: parseSearch(query.search),
    sort: parseSort(query.sort),
  };
}

export function buildArticleQuery(
  filters: ArticleFilters,
): Record<string, string> {
  const query: Record<string, string> = {};

  if (filters.page > 1) {
    query.page = String(filters.page);
  }

  if (filters.search) {
    query.search = filters.search;
  }

  if (filters.sort !== "newest") {
    query.sort = filters.sort;
  }

  return query;
}

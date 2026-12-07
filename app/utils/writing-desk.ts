import type { PublicationStatus, PostSort } from "../types/post";

import { parsePage, parseSearch, parseSort } from "./post-query";

import { normalizeApiError } from "./api-error";

export const MANAGED_POSTS_PER_PAGE = 10;

export type ManagedStatusFilter = PublicationStatus | "all";

export interface WritingDeskFilters {
  page: number;
  search: string;
  sort: PostSort;
  status: ManagedStatusFilter;
  tag?: string;
}

export function parsePublicationStatus(value: unknown): ManagedStatusFilter {
  switch (value) {
    case "draft":
    case "published":
    case "scheduled":
      return value;

    default:
      return "all";
  }
}

export function parseManagedTagFilter(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  return value.trim() || undefined;
}

export function parseWritingDeskFilters(
  query: Record<string, unknown>,
): WritingDeskFilters {
  const tag = parseManagedTagFilter(query.tag);

  return {
    page: parsePage(query.page),
    search: parseSearch(query.search),
    sort: parseSort(query.sort),
    status: parsePublicationStatus(query.status),

    ...(tag ? { tag } : {}),
  };
}

export function buildWritingDeskQuery(
  filters: WritingDeskFilters,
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

  if (filters.status !== "all") {
    query.status = filters.status;
  }

  if (filters.tag) {
    query.tag = filters.tag;
  }

  return query;
}

export function formatPublicationStatus(status: PublicationStatus): string {
  switch (status) {
    case "draft":
      return "Draft";

    case "published":
      return "Published";

    case "scheduled":
      return "Scheduled";
  }
}

export function getManagedPostErrorMessage(error: unknown): string {
  const normalized = normalizeApiError(error);

  switch (normalized.code) {
    case "POST_NOT_FOUND":
      return "This article no longer exists or is unavailable to you.";

    case "POST_CHANGED":
      return "This article has changed. Reload it before trying again.";

    case "SLUG_UNAVAILABLE":
      return "A unique article URL could not be generated.";

    case "INSUFFICIENT_PERMISSIONS":
      return "You do not have permission to manage this article.";

    case "VALIDATION_ERROR":
      return (
        normalized.details[0]?.message ??
        "Please check the article information."
      );

    case "INVALID_SESSION":
      return "Your session has expired. Please sign in again.";
  }

  if (normalized.statusCode === 429) {
    return "Too many requests. Please try again later.";
  }

  if (normalized.statusCode >= 500) {
    return "The blog server is temporarily unavailable.";
  }

  return normalized.message;
}

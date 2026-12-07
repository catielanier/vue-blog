import type { TagQuery } from "../types/tag";

import { parsePage } from "./post-query";
import { normalizeApiError } from "./api-error";

export const TAGS_PER_PAGE = 15;

export type TagSort = NonNullable<TagQuery["sort"]>;

export interface TagManagementFilters {
  page: number;
  search: string;
  sort: TagSort;
}

export function parseTagSearch(value: unknown): string {
  return typeof value === "string" ? value.trim().slice(0, 80) : "";
}

export function parseTagManagementFilters(
  query: Record<string, unknown>,
): TagManagementFilters {
  return {
    page: parsePage(query.page),
    search: parseTagSearch(query.search),
    sort: query.sort === "popular" ? "popular" : "name",
  };
}

export function buildTagManagementQuery(
  filters: TagManagementFilters,
): Record<string, string> {
  const query: Record<string, string> = {};

  if (filters.page > 1) {
    query.page = String(filters.page);
  }

  if (filters.search) {
    query.search = filters.search;
  }

  if (filters.sort !== "name") {
    query.sort = filters.sort;
  }

  return query;
}

export function normalizeTagDisplayName(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function getTagManagementErrorMessage(error: unknown): string {
  const normalized = normalizeApiError(error);

  switch (normalized.code) {
    case "TAG_ALREADY_EXISTS":
      return "A tag with this name already exists.";

    case "TAG_NOT_FOUND":
      return "This tag no longer exists. Refresh the list.";

    case "TAG_IN_USE":
      return "This tag is still referenced by one or more articles, possibly including deleted articles. Remove those references before deleting the tag.";

    case "SLUG_UNAVAILABLE":
      return "A unique URL could not be generated for this tag.";

    case "INSUFFICIENT_PERMISSIONS":
      return "Administrator access is required to manage tags.";

    case "INVALID_SESSION":
      return "Your session has expired. Please sign in again.";

    case "VALIDATION_ERROR":
      return normalized.details[0]?.message ?? "Please check the tag name.";
  }

  if (normalized.statusCode === 409) {
    return "The tag conflicts with an existing tag or article reference.";
  }

  if (normalized.statusCode === 429) {
    return "Too many requests. Please try again later.";
  }

  if (normalized.statusCode >= 500) {
    return "The blog server is temporarily unavailable.";
  }

  return normalized.message;
}

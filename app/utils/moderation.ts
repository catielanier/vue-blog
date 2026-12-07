import type {
  CommentStatus,
  CommentSort,
  ModerateCommentInput,
} from "../types/comment";

import { parsePage } from "./post-query";
import { normalizeApiError } from "./api-error";

export const MODERATION_PAGE_SIZE = 10;
export const MAX_MODERATION_REASON_LENGTH = 500;

export type ModerationStatusFilter = CommentStatus | "all";

export type ModerationAction = CommentStatus | "delete";

export interface ModerationFilters {
  page: number;
  status: ModerationStatusFilter;
  sort: CommentSort;
  postId: string;
  author: string;
}

export function parseModerationStatus(value: unknown): ModerationStatusFilter {
  switch (value) {
    case "pending":
    case "approved":
    case "rejected":
    case "all":
      return value;

    default:
      return "pending";
  }
}

export function parseModerationId(value: unknown): string {
  return typeof value === "string" && /^[a-f0-9]{24}$/i.test(value)
    ? value.toLowerCase()
    : "";
}

export function parseModerationFilters(
  query: Record<string, unknown>,
): ModerationFilters {
  return {
    page: parsePage(query.page),
    status: parseModerationStatus(query.status),
    sort: query.sort === "oldest" ? "oldest" : "newest",
    postId: parseModerationId(query.postId),
    author: parseModerationId(query.author),
  };
}

export function buildModerationQuery(
  filters: ModerationFilters,
): Record<string, string> {
  const query: Record<string, string> = {};

  if (filters.page > 1) {
    query.page = String(filters.page);
  }

  if (filters.status !== "pending") {
    query.status = filters.status;
  }

  if (filters.sort !== "newest") {
    query.sort = filters.sort;
  }

  if (filters.postId) {
    query.postId = filters.postId;
  }

  if (filters.author) {
    query.author = filters.author;
  }

  return query;
}

export function validateModerationReason(value: string): string | null {
  if (value.trim().length > MAX_MODERATION_REASON_LENGTH) {
    return "Moderation reasons must not exceed 500 characters.";
  }

  return null;
}

export function buildModerationPayload(
  status: CommentStatus,
  reason = "",
): ModerateCommentInput {
  if (status === "pending") {
    return {
      status,
      reason: null,
    };
  }

  const error = validateModerationReason(reason);

  if (error) {
    throw new Error(error);
  }

  return {
    status,
    reason: reason.trim() || null,
  };
}

export function getModerationActionLabel(action: ModerationAction): string {
  switch (action) {
    case "approved":
      return "Approve comment";

    case "rejected":
      return "Reject comment";

    case "pending":
      return "Return to pending";

    case "delete":
      return "Delete comment";
  }
}

export function getModerationSuccessMessage(action: ModerationAction): string {
  switch (action) {
    case "approved":
      return "The comment has been approved.";

    case "rejected":
      return "The comment has been rejected.";

    case "pending":
      return "The comment has been returned to moderation.";

    case "delete":
      return "The comment has been deleted.";
  }
}

export function getModerationErrorMessage(error: unknown): string {
  const normalized = normalizeApiError(error);

  switch (normalized.code) {
    case "COMMENT_NOT_FOUND":
      return "This comment no longer exists. Refresh the moderation queue.";

    case "COMMENT_CHANGED":
      return "This comment has changed. Refresh the queue before continuing.";

    case "INSUFFICIENT_PERMISSIONS":
      return "Administrator access is required to moderate comments.";

    case "INVALID_SESSION":
      return "Your session has expired. Please sign in again.";

    case "VALIDATION_ERROR":
      return (
        normalized.details[0]?.message ?? "The moderation request is invalid."
      );
  }

  if (normalized.statusCode === 429) {
    return "Too many requests. Please try again later.";
  }

  if (normalized.statusCode >= 500) {
    return "The blog server is temporarily unavailable.";
  }

  return normalized.message;
}

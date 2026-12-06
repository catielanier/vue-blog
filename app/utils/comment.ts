import type { CommentStatus } from "../types/comment";
import { normalizeApiError } from "./api-error";

export const MAX_COMMENT_LENGTH = 5000;
export const COMMENTS_PER_PAGE = 10;

export function validateComment(value: string): string | null {
  const body = value.trim();

  if (!body) {
    return "Please enter a comment.";
  }

  if (body.length > MAX_COMMENT_LENGTH) {
    return `Comments must not exceed ${MAX_COMMENT_LENGTH.toLocaleString("en-CA")} characters.`;
  }

  return null;
}

export function formatCommentStatus(status: CommentStatus): string {
  switch (status) {
    case "approved":
      return "Published";

    case "pending":
      return "Awaiting moderation";

    case "rejected":
      return "Not approved";
  }
}

export function getCommentSuccessMessage(
  status: CommentStatus,
  action: "created" | "updated",
): string {
  if (status === "pending") {
    return action === "created"
      ? "Your comment has been submitted and is awaiting moderation."
      : "Your comment has been updated and is awaiting moderation again.";
  }

  if (status === "rejected") {
    return "Your comment has not been approved for publication.";
  }

  return action === "created"
    ? "Your comment has been published."
    : "Your comment has been updated.";
}

export function getCommentErrorMessage(error: unknown): string {
  const normalized = normalizeApiError(error);

  switch (normalized.code) {
    case "COMMENTS_DISABLED":
      return "Comments are disabled for this article.";

    case "COMMENT_NOT_FOUND":
      return "This comment no longer exists.";

    case "COMMENT_CHANGED":
      return "This comment has changed. Refresh the discussion and try again.";

    case "INSUFFICIENT_PERMISSIONS":
      return "You do not have permission to perform this action.";

    case "INVALID_SESSION":
      return "Your session has expired. Please sign in again.";

    case "VALIDATION_ERROR":
      return (
        normalized.details[0]?.message ??
        "Please check your comment and try again."
      );
  }

  if (normalized.statusCode === 429) {
    return "You've submitted too many comments or edits. Please try again later.";
  }

  if (normalized.statusCode >= 500) {
    return "The blog server is temporarily unavailable.";
  }

  return normalized.message;
}

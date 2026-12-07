import type { UserRole } from "../types/user";

import { normalizeApiError } from "./api-error";

export function formatRole(role: UserRole): string {
  switch (role) {
    case "Admin":
      return "Administrator";

    case "Author":
      return "Author";

    case "User":
      return "Reader";
  }
}

export function getAccountInitial(username: string): string {
  return Array.from(username.trim())[0]?.toUpperCase() ?? "?";
}

export function hasEmailChanged(current: string, next: string): boolean {
  return current.trim().toLowerCase() !== next.trim().toLowerCase();
}

export function getAccountErrorMessage(error: unknown): string {
  const normalized = normalizeApiError(error);

  switch (normalized.code) {
    case "INVALID_CREDENTIALS":
      return "Your current password is incorrect.";

    case "RESOURCE_CONFLICT":
      return "That username or email address is already in use.";

    case "ACCOUNT_CHANGED":
      return "Your account security settings have changed. Please sign in again.";

    case "INVALID_SESSION":
      return "Your session has expired. Please sign in again.";

    case "VALIDATION_ERROR":
      return (
        normalized.details[0]?.message ??
        "Please check the information you entered."
      );
  }

  if (normalized.statusCode === 429) {
    return "Too many attempts. Please try again later.";
  }

  if (normalized.statusCode >= 500) {
    return "The blog server is temporarily unavailable.";
  }

  return normalized.message;
}

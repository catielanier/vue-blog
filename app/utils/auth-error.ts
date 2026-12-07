import { normalizeApiError } from "./api-error";

export function getAuthErrorMessage(error: unknown): string {
  const normalized = normalizeApiError(error);

  switch (normalized.code) {
    case "INVALID_CREDENTIALS":
      return "The email or password you entered is incorrect.";

    case "REGISTRATION_DISABLED":
      return "New account registration is currently unavailable.";

    case "RESOURCE_CONFLICT":
      return "An account with that email or username already exists.";

    case "INVALID_SESSION":
      return "Your session has expired. Please sign in again.";

    case "AUTH_BUSY":
      return "Another authentication operation is in progress.";

    case "NETWORK_ERROR":
      return "Unable to connect to the blog server. Please try again.";

    case "VALIDATION_ERROR":
      return "Please check the information you entered.";
  }

  if (normalized.statusCode === 429) {
    return "Too many attempts. Please wait before trying again.";
  }

  if (normalized.statusCode >= 500) {
    return "The blog server is temporarily unavailable.";
  }

  return normalized.message;
}

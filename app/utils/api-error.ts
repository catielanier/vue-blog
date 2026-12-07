import type { ApiErrorDetail } from "../types/api";

export class ApiError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
    public readonly requestId?: string,
    public readonly details: ApiErrorDetail[] = [],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function isAuthenticationFailure(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    error.statusCode === 401 &&
    error.code !== "INVALID_CREDENTIALS"
  );
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (!isRecord(error)) {
    return new ApiError(0, "UNKNOWN_ERROR", "An unexpected error occurred.");
  }

  const statusCode =
    typeof error.statusCode === "number" ? error.statusCode : 0;

  const data = error.data;

  if (isRecord(data) && isRecord(data.error)) {
    const body = data.error;

    const details = Array.isArray(body.details)
      ? body.details.filter(
          (detail): detail is ApiErrorDetail =>
            isRecord(detail) &&
            typeof detail.field === "string" &&
            typeof detail.message === "string",
        )
      : [];

    return new ApiError(
      statusCode,
      typeof body.code === "string" ? body.code : "API_ERROR",
      typeof body.message === "string"
        ? body.message
        : "The request could not be completed.",
      typeof body.requestId === "string" ? body.requestId : undefined,
      details,
    );
  }

  if (statusCode === 0) {
    return new ApiError(
      0,
      "NETWORK_ERROR",
      "Unable to connect to the blog server. Please try again.",
    );
  }

  return new ApiError(
    statusCode,
    "REQUEST_FAILED",
    "The request could not be completed.",
  );
}

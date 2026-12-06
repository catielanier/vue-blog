import { describe, expect, it } from "vitest";

import { ApiError, normalizeApiError } from "../app/utils/api-error";

describe("normalizeApiError", () => {
  it("preserves existing API errors", () => {
    const error = new ApiError(404, "POST_NOT_FOUND", "Article not found");

    expect(normalizeApiError(error)).toBe(error);
  });

  it("normalizes structured backend errors", () => {
    const error = normalizeApiError({
      statusCode: 404,
      data: {
        error: {
          code: "POST_NOT_FOUND",
          message: "The requested article does not exist",
          requestId: "request-123",
        },
      },
    });

    expect(error).toBeInstanceOf(ApiError);
    expect(error.statusCode).toBe(404);
    expect(error.code).toBe("POST_NOT_FOUND");
    expect(error.requestId).toBe("request-123");
  });

  it("preserves validation details", () => {
    const error = normalizeApiError({
      statusCode: 400,
      data: {
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid request",
          details: [
            {
              field: "title",
              message: "Title is required",
            },
          ],
        },
      },
    });

    expect(error.details).toEqual([
      {
        field: "title",
        message: "Title is required",
      },
    ]);
  });

  it("discards malformed validation details", () => {
    const error = normalizeApiError({
      statusCode: 400,
      data: {
        error: {
          details: [null, {}, "invalid"],
        },
      },
    });

    expect(error.details).toEqual([]);
  });

  it("handles network failures", () => {
    const error = normalizeApiError(new Error("Connection refused"));

    expect(error.statusCode).toBe(0);
    expect(error.code).toBe("NETWORK_ERROR");
  });

  it("handles unstructured HTTP errors", () => {
    const error = normalizeApiError({
      statusCode: 503,
    });

    expect(error.statusCode).toBe(503);
    expect(error.code).toBe("REQUEST_FAILED");
  });

  it("handles unexpected error values", () => {
    const error = normalizeApiError(null);

    expect(error.code).toBe("UNKNOWN_ERROR");
  });
});

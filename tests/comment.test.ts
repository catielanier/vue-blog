import { describe, expect, it } from "vitest";

import { ApiError } from "../app/utils/api-error";

import {
  MAX_COMMENT_LENGTH,
  validateComment,
  formatCommentStatus,
  getCommentSuccessMessage,
  getCommentErrorMessage,
} from "../app/utils/comment";

describe("validateComment", () => {
  it("accepts valid comments", () => {
    expect(validateComment("This is a comment.")).toBeNull();
  });

  it("rejects empty comments", () => {
    expect(validateComment("")).not.toBeNull();
  });

  it("rejects whitespace-only comments", () => {
    expect(validateComment(" \n\t ")).not.toBeNull();
  });

  it("accepts multiline comments", () => {
    expect(validateComment("First line\nSecond line")).toBeNull();
  });

  it("accepts the maximum comment length", () => {
    expect(validateComment("a".repeat(MAX_COMMENT_LENGTH))).toBeNull();
  });

  it("rejects oversized comments", () => {
    expect(validateComment("a".repeat(MAX_COMMENT_LENGTH + 1))).not.toBeNull();
  });

  it("validates the trimmed comment", () => {
    expect(
      validateComment(" " + "a".repeat(MAX_COMMENT_LENGTH) + " "),
    ).toBeNull();
  });
});

describe("formatCommentStatus", () => {
  it("formats approved comments", () => {
    expect(formatCommentStatus("approved")).toBe("Published");
  });

  it("formats pending comments", () => {
    expect(formatCommentStatus("pending")).toBe("Awaiting moderation");
  });

  it("formats rejected comments", () => {
    expect(formatCommentStatus("rejected")).toBe("Not approved");
  });
});

describe("getCommentSuccessMessage", () => {
  it("confirms immediate publication", () => {
    expect(getCommentSuccessMessage("approved", "created")).toContain(
      "published",
    );
  });

  it("explains initial moderation", () => {
    expect(getCommentSuccessMessage("pending", "created")).toContain(
      "awaiting moderation",
    );
  });

  it("explains moderation after editing", () => {
    expect(getCommentSuccessMessage("pending", "updated")).toContain(
      "moderation again",
    );
  });

  it("handles approved updates", () => {
    expect(getCommentSuccessMessage("approved", "updated")).toContain(
      "updated",
    );
  });

  it("handles rejected comments", () => {
    expect(getCommentSuccessMessage("rejected", "updated")).toContain(
      "not been approved",
    );
  });
});

describe("getCommentErrorMessage", () => {
  it("handles closed discussions", () => {
    expect(
      getCommentErrorMessage(
        new ApiError(403, "COMMENTS_DISABLED", "Comments disabled"),
      ),
    ).toContain("disabled");
  });

  it("handles deleted comments", () => {
    expect(
      getCommentErrorMessage(
        new ApiError(404, "COMMENT_NOT_FOUND", "Not found"),
      ),
    ).toContain("no longer exists");
  });

  it("handles concurrent comment changes", () => {
    expect(
      getCommentErrorMessage(
        new ApiError(409, "COMMENT_CHANGED", "Comment changed"),
      ),
    ).toContain("Refresh");
  });

  it("handles permission errors", () => {
    expect(
      getCommentErrorMessage(
        new ApiError(403, "INSUFFICIENT_PERMISSIONS", "Forbidden"),
      ),
    ).toContain("permission");
  });

  it("handles expired sessions", () => {
    expect(
      getCommentErrorMessage(
        new ApiError(401, "INVALID_SESSION", "Invalid session"),
      ),
    ).toContain("sign in again");
  });

  it("handles comment rate limits", () => {
    expect(
      getCommentErrorMessage(
        new ApiError(429, "COMMENT_RATE_LIMIT_EXCEEDED", "Rate limited"),
      ),
    ).toContain("too many comments");
  });

  it("handles server failures", () => {
    expect(
      getCommentErrorMessage(new ApiError(503, "UNAVAILABLE", "Unavailable")),
    ).toContain("temporarily unavailable");
  });

  it("handles connection failures", () => {
    expect(getCommentErrorMessage(new Error("Connection refused"))).toContain(
      "Unable to connect",
    );
  });
});

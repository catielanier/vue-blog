import { describe, expect, it } from "vitest";

import {
  parseModerationStatus,
  parseModerationId,
  parseModerationFilters,
  buildModerationQuery,
  validateModerationReason,
  buildModerationPayload,
  getModerationActionLabel,
  getModerationSuccessMessage,
  getModerationErrorMessage,
} from "../app/utils/moderation";

import { ApiError } from "../app/utils/api-error";

const POST_ID = "aaaaaaaaaaaaaaaaaaaaaaaa";
const AUTHOR_ID = "bbbbbbbbbbbbbbbbbbbbbbbb";

describe("parseModerationStatus", () => {
  it("defaults to pending", () => {
    expect(parseModerationStatus(undefined)).toBe("pending");
  });

  it("accepts approved status", () => {
    expect(parseModerationStatus("approved")).toBe("approved");
  });

  it("accepts rejected status", () => {
    expect(parseModerationStatus("rejected")).toBe("rejected");
  });

  it("accepts all comments", () => {
    expect(parseModerationStatus("all")).toBe("all");
  });

  it("rejects unsupported statuses", () => {
    expect(parseModerationStatus("deleted")).toBe("pending");
  });

  it("rejects repeated query parameters", () => {
    expect(parseModerationStatus(["pending", "approved"])).toBe("pending");
  });
});

describe("parseModerationId", () => {
  it("accepts MongoDB object IDs", () => {
    expect(parseModerationId(POST_ID)).toBe(POST_ID);
  });

  it("normalizes uppercase IDs", () => {
    expect(parseModerationId(POST_ID.toUpperCase())).toBe(POST_ID);
  });

  it("rejects malformed IDs", () => {
    expect(parseModerationId("invalid")).toBe("");
  });

  it("rejects array values", () => {
    expect(parseModerationId([POST_ID])).toBe("");
  });
});

describe("parseModerationFilters", () => {
  it("provides default moderation filters", () => {
    expect(parseModerationFilters({})).toEqual({
      page: 1,
      status: "pending",
      sort: "newest",
      postId: "",
      author: "",
    });
  });

  it("parses combined filters", () => {
    expect(
      parseModerationFilters({
        page: "2",
        status: "all",
        sort: "oldest",
        postId: POST_ID,
        author: AUTHOR_ID,
      }),
    ).toEqual({
      page: 2,
      status: "all",
      sort: "oldest",
      postId: POST_ID,
      author: AUTHOR_ID,
    });
  });
});

describe("buildModerationQuery", () => {
  it("omits default filters", () => {
    expect(buildModerationQuery(parseModerationFilters({}))).toEqual({});
  });

  it("preserves non-default filters", () => {
    const filters = {
      page: 3,
      status: "approved" as const,
      sort: "oldest" as const,
      postId: POST_ID,
      author: AUTHOR_ID,
    };

    expect(buildModerationQuery(filters)).toEqual({
      page: "3",
      status: "approved",
      sort: "oldest",
      postId: POST_ID,
      author: AUTHOR_ID,
    });
  });

  it("round-trips moderation filters", () => {
    const filters = {
      page: 2,
      status: "all" as const,
      sort: "newest" as const,
      postId: POST_ID,
      author: "",
    };

    expect(parseModerationFilters(buildModerationQuery(filters))).toEqual(
      filters,
    );
  });
});

describe("validateModerationReason", () => {
  it("allows an empty reason", () => {
    expect(validateModerationReason("")).toBeNull();
  });

  it("allows 500 characters", () => {
    expect(validateModerationReason("a".repeat(500))).toBeNull();
  });

  it("rejects oversized reasons", () => {
    expect(validateModerationReason("a".repeat(501))).not.toBeNull();
  });
});

describe("buildModerationPayload", () => {
  it("approves a comment", () => {
    expect(buildModerationPayload("approved")).toEqual({
      status: "approved",
      reason: null,
    });
  });

  it("rejects a comment without a reason", () => {
    expect(buildModerationPayload("rejected")).toEqual({
      status: "rejected",
      reason: null,
    });
  });

  it("trims rejection reasons", () => {
    expect(buildModerationPayload("rejected", "  Contains spam.  ")).toEqual({
      status: "rejected",
      reason: "Contains spam.",
    });
  });

  it("normalizes whitespace-only reasons", () => {
    expect(buildModerationPayload("rejected", " \n ")).toEqual({
      status: "rejected",
      reason: null,
    });
  });

  it("clears reasons when returning to pending", () => {
    expect(buildModerationPayload("pending", "Previous reason")).toEqual({
      status: "pending",
      reason: null,
    });
  });

  it("rejects oversized reasons", () => {
    expect(() => buildModerationPayload("rejected", "a".repeat(501))).toThrow();
  });
});

describe("moderation messages", () => {
  it("labels approval actions", () => {
    expect(getModerationActionLabel("approved")).toBe("Approve comment");
  });

  it("labels rejection actions", () => {
    expect(getModerationActionLabel("rejected")).toBe("Reject comment");
  });

  it("labels pending actions", () => {
    expect(getModerationActionLabel("pending")).toBe("Return to pending");
  });

  it("labels deletion actions", () => {
    expect(getModerationActionLabel("delete")).toBe("Delete comment");
  });

  it("confirms approval", () => {
    expect(getModerationSuccessMessage("approved")).toContain("approved");
  });

  it("confirms rejection", () => {
    expect(getModerationSuccessMessage("rejected")).toContain("rejected");
  });

  it("confirms deletion", () => {
    expect(getModerationSuccessMessage("delete")).toContain("deleted");
  });
});

describe("getModerationErrorMessage", () => {
  it("handles missing comments", () => {
    expect(
      getModerationErrorMessage(
        new ApiError(404, "COMMENT_NOT_FOUND", "Not found"),
      ),
    ).toContain("no longer exists");
  });

  it("handles concurrent comment changes", () => {
    expect(
      getModerationErrorMessage(
        new ApiError(409, "COMMENT_CHANGED", "Conflict"),
      ),
    ).toContain("Refresh");
  });

  it("handles administrator permission errors", () => {
    expect(
      getModerationErrorMessage(
        new ApiError(403, "INSUFFICIENT_PERMISSIONS", "Forbidden"),
      ),
    ).toContain("Administrator access");
  });

  it("handles expired authentication", () => {
    expect(
      getModerationErrorMessage(
        new ApiError(401, "INVALID_SESSION", "Unauthorized"),
      ),
    ).toContain("sign in again");
  });

  it("handles server failures", () => {
    expect(
      getModerationErrorMessage(
        new ApiError(503, "UNAVAILABLE", "Unavailable"),
      ),
    ).toContain("temporarily unavailable");
  });
});

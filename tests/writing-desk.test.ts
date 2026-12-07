import { describe, expect, it } from "vitest";

import {
  parsePublicationStatus,
  parseWritingDeskFilters,
  buildWritingDeskQuery,
  formatPublicationStatus,
  getManagedPostErrorMessage,
} from "../app/utils/writing-desk";

import { ApiError } from "../app/utils/api-error";

describe("parsePublicationStatus", () => {
  it("accepts draft status", () => {
    expect(parsePublicationStatus("draft")).toBe("draft");
  });

  it("accepts published status", () => {
    expect(parsePublicationStatus("published")).toBe("published");
  });

  it("accepts scheduled status", () => {
    expect(parsePublicationStatus("scheduled")).toBe("scheduled");
  });

  it("defaults to all articles", () => {
    expect(parsePublicationStatus(undefined)).toBe("all");
  });

  it("rejects unsupported statuses", () => {
    expect(parsePublicationStatus("deleted")).toBe("all");
  });

  it("rejects repeated parameters", () => {
    expect(parsePublicationStatus(["draft", "published"])).toBe("all");
  });
});

describe("parseWritingDeskFilters", () => {
  it("provides sensible defaults", () => {
    expect(parseWritingDeskFilters({})).toEqual({
      page: 1,
      search: "",
      sort: "newest",
      status: "all",
    });
  });

  it("parses combined filters", () => {
    expect(
      parseWritingDeskFilters({
        page: "2",
        search: "  Kotlin  ",
        sort: "popular",
        status: "published",
      }),
    ).toEqual({
      page: 2,
      search: "Kotlin",
      sort: "popular",
      status: "published",
    });
  });
});

describe("buildWritingDeskQuery", () => {
  it("omits default parameters", () => {
    expect(
      buildWritingDeskQuery({
        page: 1,
        search: "",
        sort: "newest",
        status: "all",
      }),
    ).toEqual({});
  });

  it("includes non-default parameters", () => {
    expect(
      buildWritingDeskQuery({
        page: 3,
        search: "Linux",
        sort: "oldest",
        status: "draft",
      }),
    ).toEqual({
      page: "3",
      search: "Linux",
      sort: "oldest",
      status: "draft",
    });
  });

  it("round-trips dashboard filters", () => {
    const filters = {
      page: 2,
      search: "Vue",
      sort: "popular" as const,
      status: "scheduled" as const,
    };

    expect(parseWritingDeskFilters(buildWritingDeskQuery(filters))).toEqual(
      filters,
    );
  });
});

describe("formatPublicationStatus", () => {
  it("formats draft articles", () => {
    expect(formatPublicationStatus("draft")).toBe("Draft");
  });

  it("formats published articles", () => {
    expect(formatPublicationStatus("published")).toBe("Published");
  });

  it("formats scheduled articles", () => {
    expect(formatPublicationStatus("scheduled")).toBe("Scheduled");
  });
});

describe("getManagedPostErrorMessage", () => {
  it("handles unavailable articles", () => {
    expect(
      getManagedPostErrorMessage(
        new ApiError(404, "POST_NOT_FOUND", "Not found"),
      ),
    ).toContain("no longer exists");
  });

  it("handles article conflicts", () => {
    expect(
      getManagedPostErrorMessage(new ApiError(409, "POST_CHANGED", "Conflict")),
    ).toContain("Reload");
  });

  it("handles insufficient permissions", () => {
    expect(
      getManagedPostErrorMessage(
        new ApiError(403, "INSUFFICIENT_PERMISSIONS", "Forbidden"),
      ),
    ).toContain("permission");
  });

  it("handles slug generation failures", () => {
    expect(
      getManagedPostErrorMessage(
        new ApiError(409, "SLUG_UNAVAILABLE", "Conflict"),
      ),
    ).toContain("unique article URL");
  });

  it("handles server failures", () => {
    expect(
      getManagedPostErrorMessage(
        new ApiError(503, "UNAVAILABLE", "Unavailable"),
      ),
    ).toContain("temporarily unavailable");
  });
});

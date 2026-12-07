import { describe, expect, it } from "vitest";

import {
  parseTagSearch,
  parseTagManagementFilters,
  buildTagManagementQuery,
  normalizeTagDisplayName,
  getTagManagementErrorMessage,
} from "../app/utils/tag-management";

import {
  parseManagedTagFilter,
  parseWritingDeskFilters,
  buildWritingDeskQuery,
} from "../app/utils/writing-desk";

import { ApiError } from "../app/utils/api-error";

describe("parseTagSearch", () => {
  it("trims search queries", () => {
    expect(parseTagSearch("  Vue  ")).toBe("Vue");
  });

  it("limits searches to 80 characters", () => {
    expect(parseTagSearch("a".repeat(100))).toHaveLength(80);
  });

  it("rejects repeated query parameters", () => {
    expect(parseTagSearch(["Vue", "Nuxt"])).toBe("");
  });

  it("handles missing searches", () => {
    expect(parseTagSearch(undefined)).toBe("");
  });
});

describe("parseTagManagementFilters", () => {
  it("provides default filters", () => {
    expect(parseTagManagementFilters({})).toEqual({
      page: 1,
      search: "",
      sort: "name",
    });
  });

  it("accepts popularity sorting", () => {
    expect(
      parseTagManagementFilters({
        sort: "popular",
      }).sort,
    ).toBe("popular");
  });

  it("rejects unsupported sorting", () => {
    expect(
      parseTagManagementFilters({
        sort: "newest",
      }).sort,
    ).toBe("name");
  });

  it("parses pagination and search", () => {
    expect(
      parseTagManagementFilters({
        page: "3",
        search: "Linux",
      }),
    ).toEqual({
      page: 3,
      search: "Linux",
      sort: "name",
    });
  });
});

describe("buildTagManagementQuery", () => {
  it("omits default filters", () => {
    expect(
      buildTagManagementQuery({
        page: 1,
        search: "",
        sort: "name",
      }),
    ).toEqual({});
  });

  it("preserves non-default filters", () => {
    expect(
      buildTagManagementQuery({
        page: 2,
        search: "TypeScript",
        sort: "popular",
      }),
    ).toEqual({
      page: "2",
      search: "TypeScript",
      sort: "popular",
    });
  });

  it("round-trips filters", () => {
    const filters = {
      page: 4,
      search: "Software",
      sort: "popular" as const,
    };

    expect(parseTagManagementFilters(buildTagManagementQuery(filters))).toEqual(
      filters,
    );
  });
});

describe("normalizeTagDisplayName", () => {
  it("trims surrounding whitespace", () => {
    expect(normalizeTagDisplayName("  TypeScript  ")).toBe("TypeScript");
  });

  it("collapses repeated whitespace", () => {
    expect(normalizeTagDisplayName("Web   Development")).toBe(
      "Web Development",
    );
  });

  it("preserves display casing", () => {
    expect(normalizeTagDisplayName("JavaScript")).toBe("JavaScript");
  });

  it("preserves multilingual names", () => {
    expect(normalizeTagDisplayName("中文")).toBe("中文");
  });
});

describe("getTagManagementErrorMessage", () => {
  it("handles duplicate tag names", () => {
    expect(
      getTagManagementErrorMessage(
        new ApiError(409, "TAG_ALREADY_EXISTS", "Conflict"),
      ),
    ).toContain("already exists");
  });

  it("handles referenced tags", () => {
    expect(
      getTagManagementErrorMessage(new ApiError(409, "TAG_IN_USE", "Conflict")),
    ).toContain("still referenced");
  });

  it("handles missing tags", () => {
    expect(
      getTagManagementErrorMessage(
        new ApiError(404, "TAG_NOT_FOUND", "Not found"),
      ),
    ).toContain("no longer exists");
  });

  it("handles permission failures", () => {
    expect(
      getTagManagementErrorMessage(
        new ApiError(403, "INSUFFICIENT_PERMISSIONS", "Forbidden"),
      ),
    ).toContain("Administrator");
  });

  it("handles generic conflicts", () => {
    expect(
      getTagManagementErrorMessage(new ApiError(409, "CONFLICT", "Conflict")),
    ).toContain("conflicts");
  });

  it("handles server failures", () => {
    expect(
      getTagManagementErrorMessage(
        new ApiError(503, "UNAVAILABLE", "Unavailable"),
      ),
    ).toContain("temporarily unavailable");
  });
});

describe("Writing Desk tag filters", () => {
  it("parses a tag slug", () => {
    expect(parseManagedTagFilter("typescript")).toBe("typescript");
  });

  it("omits empty tags", () => {
    expect(parseManagedTagFilter(" ")).toBeUndefined();
  });

  it("rejects repeated tag parameters", () => {
    expect(parseManagedTagFilter(["vue", "nuxt"])).toBeUndefined();
  });

  it("includes the tag in parsed dashboard filters", () => {
    expect(
      parseWritingDeskFilters({
        tag: "typescript",
      }).tag,
    ).toBe("typescript");
  });

  it("preserves the tag in dashboard navigation", () => {
    expect(
      buildWritingDeskQuery({
        page: 1,
        search: "",
        sort: "newest",
        status: "all",
        tag: "typescript",
      }),
    ).toEqual({
      tag: "typescript",
    });
  });

  it("combines tag and publication filters", () => {
    expect(
      buildWritingDeskQuery({
        page: 2,
        search: "",
        sort: "newest",
        status: "draft",
        tag: "software",
      }),
    ).toEqual({
      page: "2",
      status: "draft",
      tag: "software",
    });
  });

  it("clears the tag filter", () => {
    expect(
      buildWritingDeskQuery({
        page: 1,
        search: "",
        sort: "newest",
        status: "all",
        tag: "",
      }),
    ).toEqual({});
  });
});

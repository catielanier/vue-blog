import { describe, expect, it } from "vitest";

import {
  parsePage,
  parseSearch,
  parseSort,
  parseArticleFilters,
  buildArticleQuery,
} from "../app/utils/post-query";

describe("parsePage", () => {
  it("accepts a valid page number", () => {
    expect(parsePage("3")).toBe(3);
  });

  it("defaults to page one", () => {
    expect(parsePage(undefined)).toBe(1);
  });

  it("rejects invalid page numbers", () => {
    for (const value of ["0", "-1", "1.5", "abc", "1e3", "", "1000001"]) {
      expect(parsePage(value)).toBe(1);
    }
  });

  it("rejects repeated query parameters", () => {
    expect(parsePage(["2", "3"])).toBe(1);
  });
});

describe("parseSearch", () => {
  it("trims whitespace", () => {
    expect(parseSearch("  linux  ")).toBe("linux");
  });

  it("limits searches to 100 characters", () => {
    expect(parseSearch("a".repeat(200))).toHaveLength(100);
  });

  it("rejects non-string values", () => {
    expect(parseSearch(null)).toBe("");
    expect(parseSearch(["linux"])).toBe("");
  });
});

describe("parseSort", () => {
  it("accepts supported sort values", () => {
    expect(parseSort("newest")).toBe("newest");
    expect(parseSort("oldest")).toBe("oldest");
    expect(parseSort("popular")).toBe("popular");
  });

  it("defaults to newest for invalid values", () => {
    expect(parseSort("invalid")).toBe("newest");
    expect(parseSort(undefined)).toBe("newest");
  });
});

describe("parseArticleFilters", () => {
  it("provides default filter values", () => {
    expect(parseArticleFilters({})).toEqual({
      page: 1,
      search: "",
      sort: "newest",
    });
  });

  it("parses combined filters", () => {
    expect(
      parseArticleFilters({
        page: "3",
        search: " linux ",
        sort: "popular",
      }),
    ).toEqual({
      page: 3,
      search: "linux",
      sort: "popular",
    });
  });
});

describe("buildArticleQuery", () => {
  it("omits default query parameters", () => {
    expect(
      buildArticleQuery({
        page: 1,
        search: "",
        sort: "newest",
      }),
    ).toEqual({});
  });

  it("includes non-default parameters", () => {
    expect(
      buildArticleQuery({
        page: 2,
        search: "linux",
        sort: "popular",
      }),
    ).toEqual({
      page: "2",
      search: "linux",
      sort: "popular",
    });
  });

  it("round-trips filter values", () => {
    const filters = {
      page: 4,
      search: "vue",
      sort: "oldest" as const,
    };

    expect(parseArticleFilters(buildArticleQuery(filters))).toEqual(filters);
  });
});

import { describe, expect, it } from "vitest";

import { buildPaginationItems } from "../app/utils/pagination";

describe("buildPaginationItems", () => {
  it("returns no items when there are no pages", () => {
    expect(buildPaginationItems(1, 0)).toEqual([]);
  });

  it("handles a single page", () => {
    expect(buildPaginationItems(1, 1)).toEqual([1]);
  });

  it("shows every page for small page counts", () => {
    expect(buildPaginationItems(3, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it("shows leading pages near the beginning", () => {
    expect(buildPaginationItems(2, 12)).toEqual([
      1,
      2,
      3,
      4,
      5,
      "ellipsis",
      12,
    ]);
  });

  it("shows neighbouring pages in the middle", () => {
    expect(buildPaginationItems(6, 12)).toEqual([
      1,
      "ellipsis",
      5,
      6,
      7,
      "ellipsis",
      12,
    ]);
  });

  it("shows trailing pages near the end", () => {
    expect(buildPaginationItems(11, 12)).toEqual([
      1,
      "ellipsis",
      8,
      9,
      10,
      11,
      12,
    ]);
  });

  it("clamps pages below the available range", () => {
    expect(buildPaginationItems(0, 12)).toEqual(buildPaginationItems(1, 12));
  });

  it("clamps pages above the available range", () => {
    expect(buildPaginationItems(99, 12)).toEqual(buildPaginationItems(12, 12));
  });

  it("remains compact for large page counts", () => {
    expect(buildPaginationItems(500, 1000)).toHaveLength(7);
  });
});

import { describe, expect, it } from "vitest";
import { formatDate } from "../app/utils/date";

describe("formatDate", () => {
  it("formats a valid publication date", () => {
    expect(formatDate("2026-12-06T15:00:00.000Z")).toBe("December 6, 2026");
  });

  it("uses Toronto time when determining the date", () => {
    expect(formatDate("2026-12-06T02:00:00.000Z")).toBe("December 5, 2026");
  });

  it("handles invalid dates", () => {
    expect(formatDate("invalid")).toBe("");
  });
});

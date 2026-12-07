import { describe, expect, it } from "vitest";

import { safeRedirect } from "../app/utils/redirect";

describe("safeRedirect", () => {
  it("accepts a local route", () => {
    expect(safeRedirect("/admin")).toBe("/admin");
  });

  it("preserves query strings and fragments", () => {
    expect(safeRedirect("/posts?page=2#articles")).toBe(
      "/posts?page=2#articles",
    );
  });

  it("rejects absolute URLs", () => {
    expect(safeRedirect("https://evil.example")).toBe("/");
  });

  it("rejects protocol-relative URLs", () => {
    expect(safeRedirect("//evil.example")).toBe("/");
  });

  it("rejects backslash-based redirects", () => {
    expect(safeRedirect("/\\evil.example")).toBe("/");
  });

  it("rejects non-string values", () => {
    expect(safeRedirect(null)).toBe("/");
    expect(safeRedirect(["/admin"])).toBe("/");
  });

  it("prevents login redirect loops", () => {
    expect(safeRedirect("/login")).toBe("/");
    expect(safeRedirect("/sign-up")).toBe("/");
  });

  it("supports a custom fallback", () => {
    expect(safeRedirect(null, "/admin")).toBe("/admin");
  });
});

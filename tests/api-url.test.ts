import { describe, expect, it } from "vitest";
import { normalizeApiBase } from "../app/utils/api-url";

describe("normalizeApiBase", () => {
  it("accepts a development API URL", () => {
    expect(normalizeApiBase("http://localhost:4000/api/v2")).toBe(
      "http://localhost:4000/api/v2",
    );
  });

  it("removes trailing slashes", () => {
    expect(normalizeApiBase("https://api.example.com/api/v2///")).toBe(
      "https://api.example.com/api/v2",
    );
  });

  it("trims whitespace", () => {
    expect(normalizeApiBase(" https://api.example.com/api/v2 ")).toBe(
      "https://api.example.com/api/v2",
    );
  });

  it("rejects an empty URL", () => {
    expect(() => normalizeApiBase("")).toThrow();
  });

  it("rejects relative URLs", () => {
    expect(() => normalizeApiBase("/api/v2")).toThrow();
  });

  it("rejects unsupported protocols", () => {
    expect(() => normalizeApiBase("ftp://example.com")).toThrow();
  });

  it("rejects embedded credentials", () => {
    expect(() => normalizeApiBase("https://user:pass@example.com")).toThrow();
  });

  it("rejects query strings", () => {
    expect(() => normalizeApiBase("https://example.com?key=value")).toThrow();
  });

  it("rejects fragments", () => {
    expect(() => normalizeApiBase("https://example.com#fragment")).toThrow();
  });
});

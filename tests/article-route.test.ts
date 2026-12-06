import { describe, expect, it } from "vitest";

import { articlePath, isLegacyArticleId } from "../app/utils/article-route";

describe("isLegacyArticleId", () => {
  it("accepts MongoDB ObjectIds", () => {
    expect(isLegacyArticleId("507f1f77bcf86cd799439011")).toBe(true);
  });

  it("rejects ordinary article slugs", () => {
    expect(isLegacyArticleId("hello-world")).toBe(false);
  });

  it("rejects non-hexadecimal identifiers", () => {
    expect(isLegacyArticleId("z".repeat(24))).toBe(false);
  });

  it("rejects invalid identifier lengths", () => {
    expect(isLegacyArticleId("a".repeat(23))).toBe(false);

    expect(isLegacyArticleId("a".repeat(25))).toBe(false);
  });
});

describe("articlePath", () => {
  it("builds an article URL", () => {
    expect(articlePath("hello-world")).toBe("/post/hello-world");
  });

  it("encodes Unicode slugs", () => {
    expect(articlePath("中文")).toBe("/post/%E4%B8%AD%E6%96%87");
  });

  it("encodes path separators", () => {
    expect(articlePath("hello/world")).toBe("/post/hello%2Fworld");
  });
});

import { describe, expect, it } from "vitest";

import { estimateReadingTime } from "../app/utils/reading-time";

describe("estimateReadingTime", () => {
  it("returns at least one minute", () => {
    expect(estimateReadingTime("")).toBe(1);
    expect(estimateReadingTime("Hello world")).toBe(1);
  });

  it("estimates time for longer articles", () => {
    const body = "word ".repeat(440);

    expect(estimateReadingTime(body)).toBe(2);
  });

  it("rounds up to the next minute", () => {
    const body = "word ".repeat(221);

    expect(estimateReadingTime(body)).toBe(2);
  });

  it("excludes fenced code blocks", () => {
    const body = [
      "Example code:",
      "```typescript",
      "const word = 1;\n".repeat(500),
      "```",
    ].join("\n");

    expect(estimateReadingTime(body)).toBe(1);
  });

  it("excludes tilde-fenced code blocks", () => {
    const body = ["Example code:", "~~~", "word ".repeat(500), "~~~"].join(
      "\n",
    );

    expect(estimateReadingTime(body)).toBe(1);
  });

  it("handles Mandarin text", () => {
    expect(estimateReadingTime("这是一个中文阅读时间测试。")).toBe(1);
  });

  it("preserves Markdown link labels", () => {
    const body = "word ".repeat(220) + "[Example](https://example.com)";

    expect(estimateReadingTime(body)).toBe(2);
  });
});

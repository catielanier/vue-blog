import { describe, expect, it } from "vitest";

import {
  applyMarkdownCommand,
  countEditorWords,
} from "../app/utils/markdown-editor";

describe("applyMarkdownCommand", () => {
  it("formats selected text as bold", () => {
    expect(
      applyMarkdownCommand("Hello world", { start: 6, end: 11 }, "bold"),
    ).toEqual({
      text: "Hello **world**",
      start: 8,
      end: 13,
    });
  });

  it("inserts a selected placeholder", () => {
    expect(applyMarkdownCommand("", { start: 0, end: 0 }, "bold")).toEqual({
      text: "**bold text**",
      start: 2,
      end: 11,
    });
  });

  it("formats italic text", () => {
    expect(
      applyMarkdownCommand("Hello", { start: 0, end: 5 }, "italic").text,
    ).toBe("*Hello*");
  });

  it("formats strikethrough text", () => {
    expect(
      applyMarkdownCommand("Hello", { start: 0, end: 5 }, "strikethrough").text,
    ).toBe("~~Hello~~");
  });

  it("formats inline code containing backticks", () => {
    expect(
      applyMarkdownCommand("a`b", { start: 0, end: 3 }, "inlineCode").text,
    ).toBe("``a`b``");
  });

  it("formats the current line as a heading", () => {
    expect(
      applyMarkdownCommand(
        "First\nSecond\nThird",
        { start: 7, end: 7 },
        "heading2",
      ).text,
    ).toBe("First\n## Second\nThird");
  });

  it("changes an existing heading level", () => {
    expect(
      applyMarkdownCommand("# Introduction", { start: 5, end: 5 }, "heading3")
        .text,
    ).toBe("### Introduction");
  });

  it("inserts a heading into an empty editor", () => {
    expect(
      applyMarkdownCommand("", { start: 0, end: 0 }, "heading1").text,
    ).toBe("# Heading");
  });

  it("formats multiple selected lines as a list", () => {
    expect(
      applyMarkdownCommand(
        "First\nSecond",
        { start: 0, end: 12 },
        "unorderedList",
      ).text,
    ).toBe("- First\n- Second");
  });

  it("numbers ordered list items", () => {
    expect(
      applyMarkdownCommand(
        "First\nSecond",
        { start: 0, end: 12 },
        "orderedList",
      ).text,
    ).toBe("1. First\n2. Second");
  });

  it("preserves unselected lines", () => {
    expect(
      applyMarkdownCommand(
        "First\nSecond",
        { start: 0, end: 6 },
        "unorderedList",
      ).text,
    ).toBe("- First\nSecond");
  });

  it("inserts links and selects their URL", () => {
    const result = applyMarkdownCommand(
      "Example",
      { start: 0, end: 7 },
      "link",
    );

    expect(result.text).toBe("[Example](https://example.com)");

    expect(result.text.slice(result.start, result.end)).toBe(
      "https://example.com",
    );
  });

  it("inserts an image", () => {
    expect(applyMarkdownCommand("", { start: 0, end: 0 }, "image").text).toBe(
      "![Image description](https://example.com)",
    );
  });

  it("formats blockquotes", () => {
    expect(
      applyMarkdownCommand("First\nSecond", { start: 0, end: 12 }, "blockquote")
        .text,
    ).toBe("> First\n> Second");
  });

  it("inserts fenced code and selects the language", () => {
    const source = "const a = 1;";

    const result = applyMarkdownCommand(
      source,
      { start: 0, end: source.length },
      "codeBlock",
    );

    expect(result.text).toBe("```text\nconst a = 1;\n```");

    expect(result.text.slice(result.start, result.end)).toBe("text");
  });

  it("handles nested code fences", () => {
    const source = "```js\nconst a = 1;\n```";

    expect(
      applyMarkdownCommand(
        source,
        { start: 0, end: source.length },
        "codeBlock",
      ).text,
    ).toBe("````text\n" + source + "\n````");
  });

  it("inserts horizontal rules with blank lines", () => {
    expect(
      applyMarkdownCommand(
        "BeforeAfter",
        { start: 6, end: 6 },
        "horizontalRule",
      ).text,
    ).toBe("Before\n\n---\n\nAfter");
  });

  it("inserts tables without deleting selected text", () => {
    const result = applyMarkdownCommand(
      "Keep this",
      { start: 0, end: 9 },
      "table",
    );

    expect(result.text).toMatch(/^Keep this\n\n\| Column 1/);
  });

  it("inserts indentation at the cursor", () => {
    expect(
      applyMarkdownCommand("code", { start: 0, end: 0 }, "indent").text,
    ).toBe("  code");
  });

  it("indents multiple selected lines", () => {
    expect(
      applyMarkdownCommand("First\nSecond", { start: 0, end: 12 }, "indent")
        .text,
    ).toBe("  First\n  Second");
  });
});

describe("countEditorWords", () => {
  it("returns zero for empty input", () => {
    expect(countEditorWords("")).toBe(0);
  });

  it("counts ordinary words", () => {
    expect(countEditorWords("Hello wonderful world")).toBe(3);
  });

  it("ignores punctuation-only segments", () => {
    expect(countEditorWords("Hello, world!")).toBe(2);
  });

  it("supports multilingual content", () => {
    expect(countEditorWords("你好世界")).toBeGreaterThan(0);
  });
});

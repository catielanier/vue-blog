import { describe, expect, it } from "vitest";
import { renderMarkdown } from "../app/utils/markdown";

describe("renderMarkdown", () => {
  it("renders headings", () => {
    expect(renderMarkdown("## Hello")).toContain("<h2>Hello</h2>");
  });

  it("renders emphasis", () => {
    expect(renderMarkdown("**bold**")).toContain("<strong>bold</strong>");
  });

  it("renders links", () => {
    expect(renderMarkdown("[Example](https://example.com)")).toContain(
      'href="https://example.com"',
    );
  });

  it("escapes raw HTML", () => {
    const html = renderMarkdown("<script>alert('test')</script>");

    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });

  it("rejects javascript URLs", () => {
    const html = renderMarkdown("[Unsafe](javascript:alert%281%29)");

    expect(html).not.toContain('href="javascript:');
  });

  it("rejects raw HTML event handlers", () => {
    const html = renderMarkdown('<img src="x" onerror="alert(1)">');

    expect(html).not.toContain("<img");
  });

  it("renders Markdown tables", () => {
    const html = renderMarkdown("| Name | Value |\n| --- | --- |\n| A | B |");

    expect(html).toContain("<table>");
    expect(html).toContain("<td>A</td>");
  });

  it("preserves image alternative text", () => {
    const html = renderMarkdown(
      "![Example image](https://example.com/image.png)",
    );

    expect(html).toContain('alt="Example image"');
  });

  it("adds copy controls to fenced code blocks", () => {
    const html = renderMarkdown("```typescript\nconst a = 1;\n```");

    expect(html).toContain('class="code-block"');
    expect(html).toContain("data-copy-code");
    expect(html).toContain("code-language");
    expect(html).toContain("hljs-keyword");
  });

  it("handles unknown programming languages", () => {
    const html = renderMarkdown("```unknown-language\nhello world\n```");

    expect(html).toContain("hello world");
    expect(html).toContain("unknown-language");
  });

  it("escapes HTML inside code blocks", () => {
    const html = renderMarkdown("```text\n<script>alert(1)</script>\n```");

    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });

  it("escapes malicious code language labels", () => {
    const html = renderMarkdown("```<script>\nhello\n```");

    expect(html).not.toContain("<script>");
  });
});

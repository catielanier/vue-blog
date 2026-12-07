export type MarkdownCommand =
  | "heading1"
  | "heading2"
  | "heading3"
  | "bold"
  | "italic"
  | "strikethrough"
  | "link"
  | "image"
  | "unorderedList"
  | "orderedList"
  | "blockquote"
  | "inlineCode"
  | "codeBlock"
  | "table"
  | "horizontalRule"
  | "indent";

export interface EditorSelection {
  start: number;
  end: number;
}

export interface EditorResult extends EditorSelection {
  text: string;
}

export const MAX_ARTICLE_LENGTH = 500_000;

function replaceRange(
  text: string,
  start: number,
  end: number,
  replacement: string,
  selectionStart = replacement.length,
  selectionEnd = selectionStart,
): EditorResult {
  return {
    text: text.slice(0, start) + replacement + text.slice(end),
    start: start + selectionStart,
    end: start + selectionEnd,
  };
}

function wrapSelection(
  text: string,
  selection: EditorSelection,
  prefix: string,
  suffix: string,
  placeholder: string,
): EditorResult {
  const selected = text.slice(selection.start, selection.end) || placeholder;

  return replaceRange(
    text,
    selection.start,
    selection.end,
    `${prefix}${selected}${suffix}`,
    prefix.length,
    prefix.length + selected.length,
  );
}

function transformLines(
  text: string,
  selection: EditorSelection,
  transform: (line: string, index: number) => string,
  placeholder: string,
): EditorResult {
  const start =
    selection.start === 0 ? 0 : text.lastIndexOf("\n", selection.start - 1) + 1;

  const selectionEnd =
    selection.end > selection.start && text[selection.end - 1] === "\n"
      ? selection.end - 1
      : selection.end;

  const nextBreak = text.indexOf("\n", selectionEnd);

  const end = nextBreak === -1 ? text.length : nextBreak;

  const replacement = (text.slice(start, end) || placeholder)
    .split("\n")
    .map(transform)
    .join("\n");

  return replaceRange(text, start, end, replacement, 0, replacement.length);
}

function insertBlock(
  text: string,
  selection: EditorSelection,
  block: string,
  selectionStart = block.length,
  selectionEnd = selectionStart,
): EditorResult {
  const before = text.slice(0, selection.start);
  const after = text.slice(selection.end);

  const leading =
    !before || before.endsWith("\n\n")
      ? ""
      : before.endsWith("\n")
        ? "\n"
        : "\n\n";

  const trailing =
    !after || after.startsWith("\n\n")
      ? ""
      : after.startsWith("\n")
        ? "\n"
        : "\n\n";

  return replaceRange(
    text,
    selection.start,
    selection.end,
    `${leading}${block}${trailing}`,
    leading.length + selectionStart,
    leading.length + selectionEnd,
  );
}

function longestBacktickRun(value: string): number {
  return (value.match(/`+/g) ?? []).reduce(
    (longest, run) => Math.max(longest, run.length),
    0,
  );
}

export function applyMarkdownCommand(
  text: string,
  selection: EditorSelection,
  command: MarkdownCommand,
): EditorResult {
  const selected = text.slice(selection.start, selection.end);

  switch (command) {
    case "bold":
      return wrapSelection(text, selection, "**", "**", "bold text");

    case "italic":
      return wrapSelection(text, selection, "*", "*", "italic text");

    case "strikethrough":
      return wrapSelection(text, selection, "~~", "~~", "text");

    case "inlineCode": {
      const content = selected || "code";

      const fence = "`".repeat(longestBacktickRun(content) + 1);

      const padding =
        content.startsWith("`") ||
        content.endsWith("`") ||
        (content.startsWith(" ") &&
          content.endsWith(" ") &&
          content.trim().length > 0)
          ? " "
          : "";

      return wrapSelection(
        text,
        selection,
        fence + padding,
        padding + fence,
        "code",
      );
    }

    case "heading1":
    case "heading2":
    case "heading3": {
      const level = command === "heading1" ? 1 : command === "heading2" ? 2 : 3;

      const prefix = `${"#".repeat(level)} `;

      return transformLines(
        text,
        selection,
        (line) =>
          line.trim() ? prefix + line.replace(/^#{1,6}\s+/, "") : line,
        "Heading",
      );
    }

    case "unorderedList":
      return transformLines(
        text,
        selection,
        (line) =>
          line.trim()
            ? `- ${line.replace(/^\s*(?:[-+*]|\d+\.)\s+/, "")}`
            : line,
        "List item",
      );

    case "orderedList": {
      let number = 0;

      return transformLines(
        text,
        selection,
        (line) =>
          line.trim()
            ? `${++number}. ${line.replace(/^\s*(?:[-+*]|\d+\.)\s+/, "")}`
            : line,
        "List item",
      );
    }

    case "blockquote":
      return transformLines(
        text,
        selection,
        (line) => (line.trim() ? `> ${line}` : ">"),
        "Quote",
      );

    case "link":
    case "image": {
      const isImage = command === "image";

      const label = selected || (isImage ? "Image description" : "Link text");

      const escapedLabel = label.replace(/[\\[\]]/g, "\\$&");

      const prefix = `${isImage ? "!" : ""}[${escapedLabel}](`;

      const url = "https://example.com";

      return replaceRange(
        text,
        selection.start,
        selection.end,
        `${prefix}${url})`,
        prefix.length,
        prefix.length + url.length,
      );
    }

    case "codeBlock": {
      const content = selected || "// Your code here";

      const fence = "`".repeat(Math.max(2, longestBacktickRun(content)) + 1);

      const language = "text";

      return insertBlock(
        text,
        selection,
        `${fence}${language}\n${content}\n${fence}`,
        fence.length,
        fence.length + language.length,
      );
    }

    case "table": {
      const table = [
        "| Column 1 | Column 2 |",
        "| --- | --- |",
        "| Value | Value |",
      ].join("\n");

      return insertBlock(
        text,
        {
          start: selection.end,
          end: selection.end,
        },
        table,
        2,
        10,
      );
    }

    case "horizontalRule":
      return insertBlock(
        text,
        {
          start: selection.end,
          end: selection.end,
        },
        "---",
      );

    case "indent":
      if (selection.start === selection.end) {
        return replaceRange(text, selection.start, selection.end, "  ");
      }

      return transformLines(text, selection, (line) => `  ${line}`, "");
  }
}

export function countEditorWords(source: string): number {
  const segmenter = new Intl.Segmenter("en", {
    granularity: "word",
  });

  let count = 0;

  for (const segment of segmenter.segment(source)) {
    if (segment.isWordLike) {
      count++;
    }
  }

  return count;
}

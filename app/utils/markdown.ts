import MarkdownIt from "markdown-it";
import hljs from "highlight.js";

const markdown = new MarkdownIt({
  html: false,
  linkify: true,
  typographer: false,
  breaks: false,

  highlight(code, language) {
    if (language && hljs.getLanguage(language)) {
      try {
        return hljs.highlight(code, {
          language,
          ignoreIllegals: true,
        }).value;
      } catch {
        return "";
      }
    }

    return "";
  },
});

const defaultFence = markdown.renderer.rules.fence!;

markdown.renderer.rules.fence = (tokens, index, options, env, renderer) => {
  const token = tokens[index];

  if (!token) {
    return "";
  }

  const language = token.info.trim().split(/\s+/)[0] || "text";

  const safeLanguage = markdown.utils.escapeHtml(language);

  const renderedCode = defaultFence(tokens, index, options, env, renderer);

  return `
    <div class="code-block">
      <div class="code-toolbar">
        <span class="code-language">${safeLanguage}</span>
        <button
          type="button"
          class="code-copy"
          data-copy-code
          aria-label="Copy code to clipboard"
        >Copy</button>
      </div>
      ${renderedCode}
    </div>
  `;
};

export function renderMarkdown(source: string): string {
  return markdown.render(source);
}

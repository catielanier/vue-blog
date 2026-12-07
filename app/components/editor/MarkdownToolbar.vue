<script setup lang="ts">
import type { MarkdownCommand } from "../../utils/markdown-editor";

defineProps<{
  disabled?: boolean;
}>();

const emit = defineEmits<{
  command: [command: MarkdownCommand];
}>();

interface ToolbarItem {
  command: MarkdownCommand;
  label: string;
  title: string;
}

const groups: ToolbarItem[][] = [
  [
    {
      command: "heading1",
      label: "H1",
      title: "Heading 1 (Ctrl+Alt+1)",
    },
    {
      command: "heading2",
      label: "H2",
      title: "Heading 2 (Ctrl+Alt+2)",
    },
    {
      command: "heading3",
      label: "H3",
      title: "Heading 3 (Ctrl+Alt+3)",
    },
  ],
  [
    {
      command: "bold",
      label: "B",
      title: "Bold (Ctrl+B)",
    },
    {
      command: "italic",
      label: "I",
      title: "Italic (Ctrl+I)",
    },
    {
      command: "strikethrough",
      label: "S",
      title: "Strikethrough",
    },
  ],
  [
    {
      command: "link",
      label: "Link",
      title: "Insert link (Ctrl+K)",
    },
    {
      command: "image",
      label: "Image",
      title: "Insert image",
    },
  ],
  [
    {
      command: "unorderedList",
      label: "• List",
      title: "Unordered list",
    },
    {
      command: "orderedList",
      label: "1. List",
      title: "Ordered list",
    },
    {
      command: "blockquote",
      label: "❝",
      title: "Blockquote",
    },
  ],
  [
    {
      command: "inlineCode",
      label: "`code`",
      title: "Inline code",
    },
    {
      command: "codeBlock",
      label: "```",
      title: "Fenced code block",
    },
    {
      command: "table",
      label: "Table",
      title: "Insert table",
    },
    {
      command: "horizontalRule",
      label: "—",
      title: "Horizontal rule",
    },
  ],
];
</script>

<template>
  <div class="markdown-toolbar" role="group" aria-label="Markdown formatting">
    <div v-for="(group, index) in groups" :key="index" class="toolbar-group">
      <button
        v-for="item in group"
        :key="item.command"
        type="button"
        class="toolbar-button"
        :class="`command-${item.command}`"
        :title="item.title"
        :aria-label="item.title"
        :disabled="disabled"
        @mousedown.prevent
        @click="emit('command', item.command)"
      >
        {{ item.label }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.markdown-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);

  padding: var(--space-2) var(--space-3);

  background: var(--color-blush);
  border-bottom: 1px solid var(--color-border);
}

.toolbar-group {
  display: flex;
  align-items: center;
  gap: var(--space-1);

  padding-inline-end: var(--space-2);
  border-inline-end: 1px solid var(--color-border);
}

.toolbar-group:last-child {
  padding-inline-end: 0;
  border-inline-end: 0;
}

.toolbar-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  min-width: 34px;
  min-height: 34px;
  padding: var(--space-1) var(--space-2);

  border: 1px solid transparent;
  border-radius: var(--radius-sm);

  background: transparent;
  color: var(--color-primary);

  font-size: var(--font-size-xs);
  font-weight: 500;
  line-height: 1.4;

  transition:
    background var(--transition-fast),
    border-color var(--transition-fast);
}

.toolbar-button:hover:not(:disabled) {
  background: var(--color-surface-raised);
  border-color: var(--color-border);
}

.command-heading1,
.command-heading2,
.command-heading3 {
  font-weight: 600;
}

.command-bold {
  font-size: var(--font-size-base);
  font-weight: 700;
}

.command-italic {
  font-family: Georgia, serif;
  font-size: var(--font-size-lg);
  font-style: italic;
}

.command-strikethrough {
  text-decoration: line-through;
}

.command-inlineCode,
.command-codeBlock {
  font-family: var(--font-mono);
}

.command-blockquote {
  font-family: Georgia, serif;
  font-size: var(--font-size-lg);
}
</style>

<script setup lang="ts">
import MarkdownToolbar from "./MarkdownToolbar.vue";
import MarkdownContent from "../article/MarkdownContent.vue";
import BaseButton from "../ui/BaseButton.vue";

import {
  applyMarkdownCommand,
  countEditorWords,
  MAX_ARTICLE_LENGTH,
} from "../../utils/markdown-editor";

import type { MarkdownCommand } from "../../utils/markdown-editor";

import { estimateReadingTime } from "../../utils/reading-time";

type EditorMode = "write" | "split" | "preview";

const props = withDefaults(
  defineProps<{
    disabled?: boolean;
  }>(),
  {
    disabled: false,
  },
);

const model = defineModel<string>({
  required: true,
});

const editor = ref<HTMLElement | null>(null);
const textarea = ref<HTMLTextAreaElement | null>(null);

const mode = ref<EditorMode>("split");

const fullscreen = ref(false);
const tabIndentation = ref(false);

const feedback = ref("");
const previewSource = ref(model.value);

const editorId = useId();

let previewTimer: ReturnType<typeof setTimeout> | undefined;

const modes: {
  value: EditorMode;
  label: string;
}[] = [
  { value: "write", label: "Write" },
  { value: "split", label: "Split" },
  { value: "preview", label: "Preview" },
];

const wordCount = computed(() => countEditorWords(previewSource.value));

const characterCount = computed(() => model.value.length);

const readingTime = computed(() =>
  previewSource.value.trim() ? estimateReadingTime(previewSource.value) : 0,
);

watch(model, (value) => {
  feedback.value = "";

  if (previewTimer) {
    clearTimeout(previewTimer);
  }

  previewTimer = setTimeout(() => {
    previewSource.value = value;
  }, 150);
});

function changeMode(value: EditorMode): void {
  if (previewTimer) {
    clearTimeout(previewTimer);
  }

  previewSource.value = model.value;
  mode.value = value;
}

async function runCommand(command: MarkdownCommand): Promise<void> {
  const input = textarea.value;

  if (!input || props.disabled || mode.value === "preview") {
    return;
  }

  const result = applyMarkdownCommand(
    model.value,
    {
      start: input.selectionStart,
      end: input.selectionEnd,
    },
    command,
  );

  if (result.text.length > MAX_ARTICLE_LENGTH) {
    feedback.value =
      "This formatting operation would exceed the article length limit.";

    return;
  }

  const scrollTop = input.scrollTop;
  const scrollLeft = input.scrollLeft;

  model.value = result.text;

  await nextTick();

  if (textarea.value !== input || props.disabled) {
    return;
  }

  input.focus();

  input.setSelectionRange(result.start, result.end);

  input.scrollTop = scrollTop;
  input.scrollLeft = scrollLeft;
}

function handleKeydown(event: KeyboardEvent): void {
  if (event.isComposing || props.disabled) {
    return;
  }

  if (
    event.key === "Tab" &&
    tabIndentation.value &&
    !event.shiftKey &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey
  ) {
    event.preventDefault();

    void runCommand("indent");

    return;
  }

  if (!event.ctrlKey && !event.metaKey) {
    return;
  }

  const key = event.key.toLowerCase();

  let command: MarkdownCommand | undefined;

  if (event.altKey) {
    switch (event.code) {
      case "Digit1":
        command = "heading1";
        break;

      case "Digit2":
        command = "heading2";
        break;

      case "Digit3":
        command = "heading3";
        break;
    }
  } else if (!event.shiftKey) {
    switch (key) {
      case "b":
        command = "bold";
        break;

      case "i":
        command = "italic";
        break;

      case "k":
        command = "link";
        break;
    }
  }

  if (!command) {
    return;
  }

  event.preventDefault();

  void runCommand(command);
}

function handleFullscreenChange(): void {
  fullscreen.value = document.fullscreenElement === editor.value;
}

async function toggleFullscreen(): Promise<void> {
  try {
    if (editor.value && document.fullscreenElement === editor.value) {
      await document.exitFullscreen();

      return;
    }

    if (!editor.value?.requestFullscreen) {
      feedback.value = "Fullscreen is not supported by this browser.";

      return;
    }

    await editor.value.requestFullscreen();
  } catch {
    feedback.value = "Unable to change fullscreen mode.";
  }
}

onMounted(() => {
  document.addEventListener("fullscreenchange", handleFullscreenChange);

  if (window.matchMedia("(max-width: 768px)").matches) {
    mode.value = "write";
  }
});

onBeforeUnmount(() => {
  if (previewTimer) {
    clearTimeout(previewTimer);
  }

  document.removeEventListener("fullscreenchange", handleFullscreenChange);

  if (editor.value && document.fullscreenElement === editor.value) {
    void document.exitFullscreen().catch(() => {});
  }
});
</script>

<template>
  <div
    ref="editor"
    class="markdown-editor"
    :class="{
      'is-fullscreen': fullscreen,
    }"
  >
    <header class="editor-header">
      <div class="editor-modes" role="group" aria-label="Editor display mode">
        <button
          v-for="item in modes"
          :key="item.value"
          type="button"
          class="mode-button"
          :class="{
            active: mode === item.value,
          }"
          :aria-pressed="mode === item.value"
          @click="changeMode(item.value)"
        >
          {{ item.label }}
        </button>
      </div>

      <BaseButton
        variant="ghost"
        size="sm"
        :aria-label="fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'"
        @click="toggleFullscreen"
      >
        <svg
          v-if="!fullscreen"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
          class="fullscreen-icon"
        >
          <path d="M8 3H3v5M16 3h5v5" />
          <path d="M21 16v5h-5M3 16v5h5" />
        </svg>

        <svg
          v-else
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
          class="fullscreen-icon"
        >
          <path d="M3 8h5V3M21 8h-5V3" />
          <path d="M16 21v-5h5M8 21v-5H3" />
        </svg>

        {{ fullscreen ? "Exit fullscreen" : "Fullscreen" }}
      </BaseButton>
    </header>

    <MarkdownToolbar
      v-if="mode !== 'preview'"
      :disabled="disabled"
      @command="runCommand"
    />

    <div v-if="feedback" class="editor-feedback" role="status">
      {{ feedback }}
    </div>

    <div class="editor-workspace" :class="`mode-${mode}`">
      <section v-show="mode !== 'preview'" class="editor-pane source-pane">
        <label :for="editorId" class="pane-heading"> Markdown </label>

        <textarea
          :id="editorId"
          ref="textarea"
          v-model="model"
          class="markdown-source"
          placeholder="Start writing something..."
          :maxlength="MAX_ARTICLE_LENGTH"
          :disabled="disabled"
          spellcheck="false"
          autocomplete="off"
          autocapitalize="off"
          @keydown="handleKeydown"
        />
      </section>

      <section
        v-if="mode !== 'write'"
        class="editor-pane preview-pane"
        aria-label="Markdown preview"
      >
        <header class="pane-heading">Live preview</header>

        <div class="preview-content">
          <MarkdownContent
            v-if="previewSource.trim()"
            :source="previewSource"
          />

          <div v-else class="preview-empty">
            <p>Your writing will appear here as you type.</p>
          </div>
        </div>
      </section>
    </div>

    <footer class="editor-footer">
      <div class="editor-statistics">
        <span> {{ wordCount.toLocaleString("en-CA") }} words </span>

        <span>
          {{ characterCount.toLocaleString("en-CA") }}
          characters
        </span>

        <span> {{ readingTime }} min read </span>
      </div>

      <label
        v-if="mode !== 'preview'"
        class="indent-control"
        title="Shift+Tab moves focus out of the editor"
      >
        <input v-model="tabIndentation" type="checkbox" :disabled="disabled" />

        Indent with Tab
      </label>
    </footer>
  </div>
</template>

<style scoped>
.markdown-editor {
  display: flex;
  flex-direction: column;
  min-width: 0;

  background: var(--color-surface-raised);

  border: 1px solid var(--color-border);
  border-top: 3px solid var(--color-pink);
  border-radius: var(--radius-lg);

  box-shadow: var(--shadow-sm);
  overflow: hidden;
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;

  gap: var(--space-3);
  padding: var(--space-3);

  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
}

.editor-modes {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);

  padding: var(--space-1);

  background: var(--color-blush);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.mode-button {
  padding: var(--space-2) var(--space-4);

  border: 0;
  border-radius: var(--radius-sm);

  background: transparent;
  color: var(--color-primary);

  font-size: var(--font-size-sm);
  font-weight: 500;
}

.mode-button:hover {
  background: var(--color-surface-raised);
}

.mode-button.active {
  background: var(--color-primary);
  color: var(--color-primary-text);
}

.fullscreen-icon {
  width: 16px;
  height: 16px;
}

.editor-workspace {
  display: grid;

  min-width: 0;
  min-height: 0;
}

.mode-split {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.mode-write,
.mode-preview {
  grid-template-columns: minmax(0, 1fr);
}

.editor-pane {
  display: flex;
  flex-direction: column;

  min-width: 0;
  min-height: 0;
}

.pane-heading {
  display: block;

  margin: 0;
  padding: var(--space-3) var(--space-4);

  background: var(--color-surface);
  color: var(--color-text-muted);

  border-bottom: 1px solid var(--color-border);

  font-size: var(--font-size-xs);
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.markdown-source {
  display: block;
  box-sizing: border-box;

  width: 100%;
  height: 65vh;
  min-height: 480px;

  padding: var(--space-5);

  border: 0;
  border-radius: 0;

  background: var(--color-surface-raised);
  color: var(--color-text);

  font-family: var(--font-mono);
  font-size: 0.875rem;
  line-height: 1.85;

  tab-size: 2;
  resize: none;
  overflow: auto;
}

.markdown-source:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: -2px;
}

.mode-split .preview-pane {
  border-inline-start: 1px solid var(--color-border);
}

.preview-content {
  box-sizing: border-box;

  height: 65vh;
  min-height: 480px;
  min-width: 0;

  padding: var(--space-5);

  background: var(--color-surface);

  overflow: auto;
}

.mode-preview .preview-content > :deep(.markdown-content) {
  max-width: var(--reading-width);
  margin-inline: auto;
}

.preview-empty {
  display: grid;
  place-items: center;

  height: 100%;

  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  text-align: center;
}

.preview-empty p {
  margin: 0;
}

.editor-feedback {
  padding: var(--space-3) var(--space-4);

  background: var(--color-warning-bg);
  color: var(--color-warning);

  font-size: var(--font-size-sm);
}

.editor-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;

  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);

  border-top: 1px solid var(--color-border);
  background: var(--color-blush);

  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
}

.editor-statistics {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-4);

  font-variant-numeric: tabular-nums;
}

.indent-control {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);

  margin: 0;

  font-size: var(--font-size-xs);
  cursor: pointer;
}

.indent-control input {
  width: 16px;
  height: 16px;
  margin: 0;
  accent-color: var(--color-primary);
}

.is-fullscreen {
  width: 100%;
  height: 100%;
  max-width: none;

  border: 0;
  border-radius: 0;

  background: var(--color-surface);
}

.is-fullscreen .editor-workspace {
  flex: 1;
  overflow: auto;
}

.is-fullscreen .markdown-source,
.is-fullscreen .preview-content {
  flex: 1;
  height: auto;
  min-height: 0;
}

@media (max-width: 768px) {
  .mode-split {
    grid-template-columns: minmax(0, 1fr);
  }

  .mode-split .preview-pane {
    border-inline-start: 0;
    border-top: 1px solid var(--color-border);
  }

  .markdown-source,
  .preview-content {
    height: 55vh;
    min-height: 320px;
    padding: var(--space-4);
  }

  .is-fullscreen .mode-split .editor-pane {
    min-height: 320px;
  }

  .editor-statistics {
    gap: var(--space-2) var(--space-3);
  }
}
</style>

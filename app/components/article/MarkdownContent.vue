<script setup lang="ts">
import { renderMarkdown } from "../../utils/markdown";
import { copyToClipboard } from "../../utils/clipboard";

const props = defineProps<{
  source: string;
}>();

const html = computed(() => renderMarkdown(props.source));

const timers = new Map<HTMLButtonElement, ReturnType<typeof setTimeout>>();

async function handleClick(event: MouseEvent): Promise<void> {
  if (!(event.target instanceof Element)) {
    return;
  }

  const button = event.target.closest<HTMLButtonElement>(
    "button[data-copy-code]",
  );

  if (!button) {
    return;
  }

  const code = button.closest(".code-block")?.querySelector("pre code");

  if (!code) {
    return;
  }

  const existingTimer = timers.get(button);

  if (existingTimer) {
    clearTimeout(existingTimer);
  }

  const copied = await copyToClipboard(code.textContent ?? "");

  button.textContent = copied ? "Copied!" : "Copy failed";

  button.setAttribute(
    "aria-label",
    copied ? "Code copied to clipboard" : "Unable to copy code",
  );

  const timer = setTimeout(() => {
    button.textContent = "Copy";

    button.setAttribute("aria-label", "Copy code to clipboard");

    timers.delete(button);
  }, 2000);

  timers.set(button, timer);
}

onBeforeUnmount(() => {
  for (const timer of timers.values()) {
    clearTimeout(timer);
  }

  timers.clear();
});
</script>

<template>
  <!-- eslint-disable vue/no-v-html -->
  <div class="markdown-content" @click="handleClick" v-html="html" />
  <!-- eslint-enable vue/no-v-html -->
</template>

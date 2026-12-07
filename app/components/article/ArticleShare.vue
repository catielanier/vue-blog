<script setup lang="ts">
import BaseButton from "../ui/BaseButton.vue";
import { copyToClipboard } from "../../utils/clipboard";

const props = defineProps<{
  title: string;
  url: string;
}>();

const feedback = ref("");

let timer: ReturnType<typeof setTimeout> | undefined;

function showFeedback(message: string): void {
  if (timer) {
    clearTimeout(timer);
  }

  feedback.value = message;

  timer = setTimeout(() => {
    feedback.value = "";
  }, 3000);
}

async function copyLink(): Promise<void> {
  const copied = await copyToClipboard(props.url);

  showFeedback(copied ? "Link copied!" : "Unable to copy link.");
}

async function shareArticle(): Promise<void> {
  if (navigator.share) {
    try {
      await navigator.share({
        title: props.title,
        url: props.url,
      });

      return;
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        return;
      }
    }
  }

  await copyLink();
}

onBeforeUnmount(() => {
  if (timer) {
    clearTimeout(timer);
  }
});
</script>

<template>
  <div class="article-share">
    <div class="share-actions">
      <BaseButton variant="secondary" size="sm" @click="shareArticle">
        Share article
      </BaseButton>

      <BaseButton variant="ghost" size="sm" @click="copyLink">
        Copy link
      </BaseButton>
    </div>

    <span class="share-feedback" aria-live="polite">
      {{ feedback }}
    </span>
  </div>
</template>

<style scoped>
.article-share {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
}

.share-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.share-feedback {
  color: var(--color-primary);
  font-size: var(--font-size-sm);
}
</style>

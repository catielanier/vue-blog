<script setup lang="ts">
import type { PostAuthor } from "../../types/post";
import { formatDate } from "../../utils/date";

const props = defineProps<{
  publishedAt: string;
  author: PostAuthor | null;
  viewCount?: number;
  readingTime?: number;
}>();

const publicationDate = computed(() => formatDate(props.publishedAt));

const formattedViews = computed(() =>
  new Intl.NumberFormat("en-CA").format(props.viewCount ?? 0),
);
</script>

<template>
  <div class="article-meta">
    <span v-if="author">
      {{ author.username }}
    </span>

    <span v-if="author" class="separator" aria-hidden="true"> · </span>

    <time :datetime="publishedAt">
      {{ publicationDate }}
    </time>

    <template v-if="readingTime !== undefined">
      <span class="separator" aria-hidden="true"> · </span>

      <span>{{ readingTime }} min read</span>
    </template>

    <template v-if="viewCount !== undefined">
      <span class="separator" aria-hidden="true"> · </span>

      <span>
        {{ formattedViews }}
        {{ viewCount === 1 ? "view" : "views" }}
      </span>
    </template>
  </div>
</template>

<style scoped>
.article-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-1) var(--space-2);
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
  line-height: 1.5;
}

.separator {
  color: var(--color-border-strong);
}
</style>

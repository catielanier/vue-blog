<script setup lang="ts">
import type { PostSummary } from "../../types/post";

import ArticleImage from "./ArticleImage.vue";
import ArticleMeta from "./ArticleMeta.vue";
import TagLink from "../ui/TagLink.vue";

const props = defineProps<{
  post: PostSummary;
}>();

const imageFailed = ref(false);

const hasImage = computed(
  () => Boolean(props.post.headerImage) && !imageFailed.value,
);

const articleUrl = computed(
  () => `/post/${encodeURIComponent(props.post.slug)}`,
);

watch(
  () => props.post.headerImage,
  () => {
    imageFailed.value = false;
  },
);
</script>

<template>
  <article class="article-card" :class="{ 'article-card--text': !hasImage }">
    <NuxtLink
      v-if="hasImage"
      :to="articleUrl"
      :aria-label="`Read ${post.title}`"
      class="card-media"
      tabindex="-1"
    >
      <ArticleImage :src="post.headerImage" @unavailable="imageFailed = true" />
    </NuxtLink>

    <div class="card-content">
      <ArticleMeta :published-at="post.publishedAt" :author="post.author" />

      <h3 class="card-title">
        <NuxtLink :to="articleUrl">
          {{ post.title }}
        </NuxtLink>
      </h3>

      <p v-if="post.excerpt" class="card-excerpt">
        {{ post.excerpt }}
      </p>

      <div v-if="post.tags.length" class="card-tags" aria-label="Article tags">
        <TagLink v-for="tag in post.tags" :key="tag.id" :tag="tag" />
      </div>

      <div class="card-footer">
        <NuxtLink
          :to="articleUrl"
          :aria-label="`Read more: ${post.title}`"
          class="read-more"
        >
          Read more
          <span aria-hidden="true">→</span>
        </NuxtLink>
      </div>
    </div>
  </article>
</template>

<style scoped>
.article-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  height: 100%;
  background: var(--color-surface-raised);
  border: 1px solid var(--color-border);
  border-top: 3px solid var(--color-pink);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-sm);

  transition:
    border-color var(--transition-normal),
    box-shadow var(--transition-normal);
}

.article-card:hover {
  border-color: var(--color-border-strong);
  border-top-color: var(--color-pink);
  box-shadow: var(--shadow-md);
}
.card-media {
  display: block;
  aspect-ratio: 16 / 9;
  overflow: hidden;
}

.card-media :deep(img) {
  transition: transform var(--transition-normal);
}

.card-media:hover :deep(img) {
  transform: scale(1.025);
}

.card-content {
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: var(--space-3);
  padding: clamp(1.25rem, 3vw, 1.75rem);
}

.card-title {
  font-size: clamp(1.75rem, 2.5vw, 2.125rem);
}

.card-title a {
  color: var(--color-heading);
  text-decoration: none;
}

.card-title a:hover {
  color: var(--color-link);
}

.card-excerpt {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 4;
  overflow: hidden;
  overflow-wrap: anywhere;

  color: var(--color-text-muted);
  font-size: var(--font-size-base);
  line-height: 1.7;
  margin: 0;
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-top: var(--space-1);
}

.card-footer {
  margin-top: auto;
  padding-top: var(--space-3);
}

.read-more {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--font-size-sm);
  font-weight: 600;
  text-decoration: none;
}

.read-more span {
  transition: transform var(--transition-fast);
}

.read-more:hover span {
  transform: translateX(4px);
}

.article-card--text .card-content {
  padding-top: var(--space-8);
}
</style>

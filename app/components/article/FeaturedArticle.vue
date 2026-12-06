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
  <article class="featured" :class="{ 'featured--text': !hasImage }">
    <NuxtLink
      v-if="hasImage"
      :to="articleUrl"
      :aria-label="`Read ${post.title}`"
      class="featured-media"
      tabindex="-1"
    >
      <ArticleImage
        :src="post.headerImage"
        eager
        @unavailable="imageFailed = true"
      />
    </NuxtLink>

    <div class="featured-content">
      <p class="eyebrow featured-label">Latest article</p>

      <h3 class="featured-title">
        <NuxtLink :to="articleUrl">
          {{ post.title }}
        </NuxtLink>
      </h3>

      <ArticleMeta :published-at="post.publishedAt" :author="post.author" />

      <p v-if="post.excerpt" class="featured-excerpt">
        {{ post.excerpt }}
      </p>

      <div
        v-if="post.tags.length"
        class="featured-tags"
        aria-label="Article tags"
      >
        <TagLink v-for="tag in post.tags" :key="tag.id" :tag="tag" />
      </div>

      <NuxtLink
        :to="articleUrl"
        :aria-label="`Continue reading: ${post.title}`"
        class="featured-link"
      >
        Continue reading
        <span aria-hidden="true">→</span>
      </NuxtLink>
    </div>
  </article>
</template>

<style scoped>
.featured {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  background: var(--color-surface-raised);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}

.featured-media {
  min-height: 320px;
  position: relative;
  overflow: hidden;
}

.featured-media :deep(.article-image) {
  position: absolute;
  inset: 0;
}

.featured-media :deep(img) {
  transition: transform var(--transition-normal);
}

.featured-media:hover :deep(img) {
  transform: scale(1.025);
}

.featured-content {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: var(--space-4);
  padding: clamp(1.5rem, 4vw, 3rem);
  min-width: 0;
}

.featured-label {
  margin: 0;
}

.featured-title {
  font-size: clamp(2rem, 3.5vw, 3rem);
}

.featured-title a {
  color: var(--color-heading);
  text-decoration: none;
}

.featured-title a:hover {
  color: var(--color-link);
}

.featured-excerpt {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 5;
  overflow: hidden;
  overflow-wrap: anywhere;

  margin: 0;
  color: var(--color-text-muted);
  line-height: 1.8;
}

.featured-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.featured-link {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-5);
  border-radius: var(--radius-md);

  background: var(--color-primary);
  color: var(--color-primary-text);
  font-weight: 500;
  font-size: var(--font-size-sm);
  text-decoration: none;

  transition: background var(--transition-fast);
}

.featured-link:hover {
  background: var(--color-primary-hover);
  color: var(--color-primary-text);
}

.featured--text {
  grid-template-columns: 1fr;
  border-left: 4px solid var(--color-pink);
}

.featured--text .featured-content {
  max-width: 900px;
  padding-block: var(--space-12);
}

@media (max-width: 768px) {
  .featured {
    grid-template-columns: 1fr;
  }

  .featured-media {
    min-height: 0;
    aspect-ratio: 16 / 9;
  }
}
</style>

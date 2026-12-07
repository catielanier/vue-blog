<script setup lang="ts">
import type { ManagedPostSummary } from "../../types/post";

import PublicationBadge from "../ui/PublicationBadge.vue";

import { formatDate } from "../../utils/date";
import { articlePath, articleEditPath } from "../../utils/article-route";

const props = defineProps<{
  post: ManagedPostSummary;
  showAuthor?: boolean;
}>();

const imageFailed = ref(false);

const hasImage = computed(
  () => Boolean(props.post.headerImage) && !imageFailed.value,
);

const formattedViews = computed(() =>
  props.post.viewCount.toLocaleString("en-CA"),
);

watch(
  () => props.post.headerImage,
  () => {
    imageFailed.value = false;
  },
);
</script>

<template>
  <article class="managed-post">
    <div class="post-thumbnail">
      <img
        v-if="hasImage && post.headerImage"
        :src="post.headerImage"
        alt=""
        loading="lazy"
        @error="imageFailed = true"
      />

      <svg
        v-else
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <path d="M14 2v6h6" />
        <path d="M8 13h8M8 17h6" />
      </svg>
    </div>

    <div class="post-information">
      <div class="post-status">
        <PublicationBadge :status="post.status" />
      </div>

      <h3 class="post-title">
        <NuxtLink :to="articleEditPath(post.id)">
          {{ post.title }}
        </NuxtLink>
      </h3>

      <div class="post-metadata">
        <span v-if="showAuthor">
          {{ post.author?.username ?? "Unknown author" }}
        </span>

        <span v-if="post.status === 'published'">
          Published {{ formatDate(post.publishedAt) }}
        </span>

        <span v-else-if="post.status === 'scheduled'">
          Scheduled for {{ formatDate(post.publishedAt) }}
        </span>

        <span v-else> Draft </span>

        <span> Updated {{ formatDate(post.updatedAt) }} </span>
      </div>
    </div>

    <div class="post-views">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.75"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>

      <span>
        {{ formattedViews }}
        {{ post.viewCount === 1 ? "view" : "views" }}
      </span>
    </div>

    <div class="post-actions">
      <NuxtLink
        :to="articleEditPath(post.id)"
        class="post-action edit-action"
        :aria-label="`Edit ${post.title}`"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="m16 3 5 5L8 21H3v-5L16 3Z" />
          <path d="m14 5 5 5" />
        </svg>

        Edit
      </NuxtLink>

      <NuxtLink
        v-if="post.status === 'published'"
        :to="articlePath(post.slug)"
        class="post-action"
        target="_blank"
        rel="noopener noreferrer"
        :aria-label="`View ${post.title}`"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M13 5h6v6M19 5l-9 9" />
          <path d="M19 13v6H5V5h6" />
        </svg>

        View
      </NuxtLink>
    </div>
  </article>
</template>

<style scoped>
.managed-post {
  display: grid;

  grid-template-columns: 88px minmax(0, 1fr) 100px auto;

  align-items: center;
  gap: var(--space-5);

  padding-block: var(--space-5);
}

.post-thumbnail {
  display: grid;
  place-items: center;

  width: 88px;
  aspect-ratio: 4 / 3;

  background: var(--color-blush);
  color: var(--color-primary);

  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);

  overflow: hidden;
}

.post-thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.post-thumbnail svg {
  width: 26px;
  height: 26px;
  opacity: 0.7;
}

.post-information {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  min-width: 0;
}

.post-title {
  font-size: clamp(1.375rem, 2.5vw, 1.75rem);
  line-height: 1.2;
}

.post-title a {
  color: var(--color-heading);
  text-decoration: none;
}

.post-title a:hover {
  color: var(--color-link);
}

.post-metadata {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1) var(--space-3);

  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
}

.post-views {
  display: flex;
  align-items: center;
  gap: var(--space-2);

  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
}

.post-views svg,
.post-action svg {
  width: 16px;
  height: 16px;

  flex-shrink: 0;
}

.post-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-2);
}

.post-action {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);

  padding: var(--space-2) var(--space-3);

  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);

  color: var(--color-primary);

  font-size: var(--font-size-xs);
  font-weight: 500;
  text-decoration: none;
}

.post-action:hover {
  background: var(--color-blush);
  border-color: var(--color-primary);
}

.edit-action {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-primary-text);
}

.edit-action:hover {
  background: var(--color-primary-hover);
  color: var(--color-primary-text);
}

.post-actions {
  flex-wrap: wrap;
}

@media (max-width: 768px) {
  .managed-post {
    grid-template-columns: 64px minmax(0, 1fr);
    gap: var(--space-3);
  }

  .post-thumbnail {
    width: 64px;
    align-self: start;
  }

  .post-views {
    grid-column: 2;
  }

  .post-actions {
    grid-column: 2;
    justify-content: flex-start;
  }
}
</style>

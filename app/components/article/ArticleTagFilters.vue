<script setup lang="ts">
import type { TagSummary } from "../../types/tag";
import type { ArticleFilters } from "../../utils/post-query";

import { buildArticleQuery } from "../../utils/post-query";

const props = defineProps<{
  tags: TagSummary[];
  activeTag?: TagSummary | null;
  filters: ArticleFilters;
}>();

const visibleTags = computed(() => {
  const tags = [...props.tags];
  const activeTag = props.activeTag;

  if (activeTag && !tags.some((tag) => tag.id === activeTag.id)) {
    tags.unshift(activeTag);
  }

  return tags;
});

function tagDestination(slug?: string) {
  return {
    path: slug ? `/tag/${encodeURIComponent(slug)}` : "/",

    query: buildArticleQuery({
      ...props.filters,
      page: 1,
    }),

    hash: "#articles",
  };
}
</script>

<template>
  <nav class="tag-filters" aria-label="Filter articles by tag">
    <NuxtLink
      :to="tagDestination()"
      class="filter-tag"
      :class="{ active: !activeTag }"
      :aria-current="!activeTag ? 'true' : undefined"
    >
      All articles
    </NuxtLink>

    <NuxtLink
      v-for="tag in visibleTags"
      :key="tag.id"
      :to="tagDestination(tag.slug)"
      class="filter-tag"
      :class="{ active: activeTag?.slug === tag.slug }"
      :aria-current="activeTag?.slug === tag.slug ? 'true' : undefined"
    >
      {{ tag.name }}

      <span class="tag-count">
        {{ tag.postCount }}
      </span>
    </NuxtLink>
  </nav>
</template>

<style scoped>
.tag-filters {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.filter-tag {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);

  padding: var(--space-2) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);

  background: var(--color-surface-raised);
  color: var(--color-primary);

  font-size: var(--font-size-sm);
  font-weight: 500;
  line-height: 1.4;
  text-decoration: none;

  transition:
    background var(--transition-fast),
    border-color var(--transition-fast),
    color var(--transition-fast);
}

.filter-tag:hover {
  background: var(--color-blush);
  border-color: var(--color-primary);
}

.filter-tag.active {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-primary-text);
}

.tag-count {
  font-size: var(--font-size-xs);
  opacity: 0.8;
}
</style>

<script setup lang="ts">
import type { Pagination } from "../../types/api";

import type { ArticleFilters } from "../../utils/post-query";

import { buildArticleQuery } from "../../utils/post-query";

import { buildPaginationItems } from "../../utils/pagination";

const props = defineProps<{
  pagination: Pagination;
  filters: ArticleFilters;
  path: string;
}>();

const items = computed(() =>
  buildPaginationItems(props.pagination.page, props.pagination.totalPages),
);

function pageDestination(page: number) {
  return {
    path: props.path,

    query: buildArticleQuery({
      ...props.filters,
      page,
    }),

    hash: "#articles",
  };
}
</script>

<template>
  <nav
    v-if="pagination.totalPages > 1"
    class="pagination"
    aria-label="Article pagination"
  >
    <NuxtLink
      v-if="pagination.hasPreviousPage"
      :to="pageDestination(pagination.page - 1)"
      class="pagination-button direction"
      aria-label="Previous page"
    >
      <span aria-hidden="true">←</span>
      <span class="direction-label">Previous</span>
    </NuxtLink>

    <span
      v-else
      class="pagination-button direction disabled"
      aria-disabled="true"
    >
      <span aria-hidden="true">←</span>
      <span class="direction-label">Previous</span>
    </span>

    <template
      v-for="(item, index) in items"
      :key="item === 'ellipsis' ? `gap-${index}` : item"
    >
      <span
        v-if="item === 'ellipsis'"
        class="pagination-ellipsis"
        aria-hidden="true"
      >
        …
      </span>

      <span
        v-else-if="item === pagination.page"
        class="pagination-button current"
        aria-current="page"
        :aria-label="`Page ${item}`"
      >
        {{ item }}
      </span>

      <NuxtLink
        v-else
        :to="pageDestination(item)"
        class="pagination-button"
        :aria-label="`Page ${item}`"
      >
        {{ item }}
      </NuxtLink>
    </template>

    <NuxtLink
      v-if="pagination.hasNextPage"
      :to="pageDestination(pagination.page + 1)"
      class="pagination-button direction"
      aria-label="Next page"
    >
      <span class="direction-label">Next</span>
      <span aria-hidden="true">→</span>
    </NuxtLink>

    <span
      v-else
      class="pagination-button direction disabled"
      aria-disabled="true"
    >
      <span class="direction-label">Next</span>
      <span aria-hidden="true">→</span>
    </span>
  </nav>
</template>

<style scoped>
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.pagination-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);

  min-width: 42px;
  min-height: 42px;
  padding: var(--space-2) var(--space-3);

  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);

  color: var(--color-primary);
  background: var(--color-surface-raised);

  font-size: var(--font-size-sm);
  font-weight: 500;
  text-decoration: none;

  transition:
    background var(--transition-fast),
    border-color var(--transition-fast);
}

a.pagination-button:hover {
  background: var(--color-blush);
  border-color: var(--color-primary);
}

.pagination-button.current {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-primary-text);
}

.pagination-button.disabled {
  opacity: 0.4;
}

.pagination-ellipsis {
  padding-inline: var(--space-1);
  color: var(--color-text-muted);
}

.direction {
  padding-inline: var(--space-4);
}

@media (max-width: 640px) {
  .direction-label {
    display: none;
  }

  .pagination-button {
    min-width: 36px;
    min-height: 40px;
    padding-inline: var(--space-2);
  }
}
</style>

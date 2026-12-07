<script setup lang="ts">
import type { TagSummary } from "../../types/tag";

import BaseButton from "../ui/BaseButton.vue";

defineProps<{
  tag: TagSummary;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  rename: [tag: TagSummary];
  remove: [tag: TagSummary];
}>();
</script>

<template>
  <article class="managed-tag">
    <div class="tag-icon" aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path
          d="M20 13.5 13.5 20a2 2 0 0 1-2.8 0L3 12.3V3h9.3L20 10.7a2 2 0 0 1 0 2.8Z"
        />
        <circle cx="7.5" cy="7.5" r="1" />
      </svg>
    </div>

    <div class="tag-information">
      <h3>{{ tag.name }}</h3>

      <code class="tag-slug">
        {{ `/tag/${tag.slug}` }}
      </code>
    </div>

    <div class="tag-usage">
      <NuxtLink
        v-if="tag.postCount > 0"
        :to="{
          path: '/admin',
          query: { tag: tag.slug },
        }"
        class="usage-link"
      >
        {{ tag.postCount.toLocaleString("en-CA") }}
        {{ tag.postCount === 1 ? "article" : "articles" }}
      </NuxtLink>

      <span v-else class="unused-tag"> No active articles </span>
    </div>

    <div class="tag-actions">
      <BaseButton
        variant="secondary"
        size="sm"
        :disabled="disabled"
        @click="emit('rename', tag)"
      >
        Rename
      </BaseButton>

      <BaseButton
        variant="ghost"
        size="sm"
        class="delete-tag"
        :disabled="disabled || tag.postCount > 0"
        :title="
          tag.postCount > 0
            ? 'Remove this tag from its articles first'
            : 'Delete tag'
        "
        @click="emit('remove', tag)"
      >
        Delete
      </BaseButton>
    </div>
  </article>
</template>

<style scoped>
.managed-tag {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr) 140px auto;

  align-items: center;
  gap: var(--space-4);

  padding-block: var(--space-5);
}

.tag-icon {
  display: grid;
  place-items: center;

  width: 44px;
  height: 44px;

  background: var(--color-blush);
  color: var(--color-primary);

  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.tag-icon svg {
  width: 22px;
  height: 22px;
}

.tag-information {
  min-width: 0;
}

.tag-information h3 {
  margin: 0 0 var(--space-1);

  font-size: 1.5rem;
  overflow-wrap: anywhere;
}

.tag-slug {
  color: var(--color-text-muted);
  font-family: var(--font-mono);
  font-size: var(--font-size-xs);

  overflow-wrap: anywhere;
}

.tag-usage {
  font-size: var(--font-size-sm);
}

.usage-link {
  color: var(--color-link);
  font-weight: 500;
}

.unused-tag {
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
}

.tag-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.delete-tag {
  color: var(--color-danger);
}

.delete-tag:hover:not(:disabled) {
  background: var(--color-danger-bg);
}

@media (max-width: 768px) {
  .managed-tag {
    grid-template-columns: 44px minmax(0, 1fr);
    gap: var(--space-3);
  }

  .tag-usage,
  .tag-actions {
    grid-column: 2;
  }

  .tag-actions {
    justify-content: flex-start;
  }
}
</style>

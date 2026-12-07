<script setup lang="ts">
import type { Tag } from "../../types/tag";

defineProps<{
  tag: Tag;
}>();
</script>

<template>
  <NuxtLink :to="`/tag/${encodeURIComponent(tag.slug)}`" class="tag">
    {{ tag.name }}
  </NuxtLink>
</template>

<style scoped>
.tag {
  display: inline-flex;
  align-items: center;
  padding: var(--space-1) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  color: var(--color-primary);
  font-size: var(--font-size-xs);
  font-weight: 500;
  text-decoration: none;

  transition:
    background var(--transition-fast),
    border-color var(--transition-fast);
}

.tag:hover {
  background: var(--color-blush);
  border-color: var(--color-primary);
}
</style>

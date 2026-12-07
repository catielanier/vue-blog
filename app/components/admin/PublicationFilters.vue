<script setup lang="ts">
import type { ManagedStatusFilter } from "../../utils/writing-desk";

defineProps<{
  activeStatus: ManagedStatusFilter;
}>();

const emit = defineEmits<{
  select: [status: ManagedStatusFilter];
}>();

const filters = [
  { value: "all", label: "All articles" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Drafts" },
  { value: "scheduled", label: "Scheduled" },
] as const;
</script>

<template>
  <div
    class="publication-filters"
    role="group"
    aria-label="Filter by publication status"
  >
    <button
      v-for="filter in filters"
      :key="filter.value"
      type="button"
      class="publication-filter"
      :class="{
        active: activeStatus === filter.value,
      }"
      :aria-pressed="activeStatus === filter.value"
      @click="emit('select', filter.value)"
    >
      {{ filter.label }}
    </button>
  </div>
</template>

<style scoped>
.publication-filters {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.publication-filter {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  padding: var(--space-2) var(--space-4);

  background: var(--color-surface-raised);
  color: var(--color-primary);

  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);

  font-size: var(--font-size-sm);
  font-weight: 500;

  transition:
    background var(--transition-fast),
    border-color var(--transition-fast),
    color var(--transition-fast);
}

.publication-filter:hover {
  background: var(--color-blush);
  border-color: var(--color-primary);
}

.publication-filter.active {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-primary-text);
}
</style>

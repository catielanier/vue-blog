<script setup lang="ts">
import type { Pagination } from "../../types/api";

import BaseButton from "./BaseButton.vue";

defineProps<{
  pagination: Pagination;
  busy?: boolean;
  label?: string;
}>();

const emit = defineEmits<{
  change: [page: number];
}>();
</script>

<template>
  <nav
    v-if="pagination.totalPages > 1"
    class="comment-pagination"
    :aria-label="label ?? 'Pagination'"
  >
    <BaseButton
      variant="secondary"
      size="sm"
      :disabled="busy || !pagination.hasPreviousPage"
      @click="emit('change', pagination.page - 1)"
    >
      <span aria-hidden="true">←</span>
      Previous
    </BaseButton>

    <span class="page-label">
      Page {{ pagination.page }} of {{ pagination.totalPages }}
    </span>

    <BaseButton
      variant="secondary"
      size="sm"
      :disabled="busy || !pagination.hasNextPage"
      @click="emit('change', pagination.page + 1)"
    >
      Next
      <span aria-hidden="true">→</span>
    </BaseButton>
  </nav>
</template>

<style scoped>
.comment-pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;

  gap: var(--space-3);

  margin-top: var(--space-4);
}

.page-label {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  font-variant-numeric: tabular-nums;
}
</style>

<script setup lang="ts">
import type { CommentStatus } from "../../types/comment";

defineProps<{
  status: CommentStatus;
}>();

const labels: Record<CommentStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};
</script>

<template>
  <span class="moderation-badge" :class="`moderation-badge--${status}`">
    <span class="moderation-dot" aria-hidden="true" />

    {{ labels[status] }}
  </span>
</template>

<style scoped>
.moderation-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);

  padding: var(--space-1) var(--space-3);

  border-radius: var(--radius-full);

  font-size: var(--font-size-xs);
  font-weight: 500;
  line-height: 1.5;

  white-space: nowrap;
}

.moderation-dot {
  width: 6px;
  height: 6px;

  flex-shrink: 0;

  border-radius: 50%;
  background: currentColor;
}

.moderation-badge--pending {
  color: var(--color-warning);
  background: var(--color-warning-bg);
}

.moderation-badge--approved {
  color: var(--color-success);
  background: var(--color-success-bg);
}

.moderation-badge--rejected {
  color: var(--color-danger);
  background: var(--color-danger-bg);
}
</style>

<script setup lang="ts">
import type { CommentStatus } from "../../types/comment";

import type { ModerationStatusFilter } from "../../utils/moderation";

defineProps<{
  counts: Record<CommentStatus, number | null>;
  activeStatus: ModerationStatusFilter;
  loading?: boolean;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  select: [status: CommentStatus];
}>();

const stats = [
  {
    status: "pending",
    label: "Pending",
    description: "Awaiting your review",
  },
  {
    status: "approved",
    label: "Approved",
    description: "Approved for publication",
  },
  {
    status: "rejected",
    label: "Rejected",
    description: "Not approved for publication",
  },
] as const;
</script>

<template>
  <div class="moderation-stats" :aria-busy="loading">
    <button
      v-for="stat in stats"
      :key="stat.status"
      type="button"
      class="moderation-stat"
      :class="[
        `moderation-stat--${stat.status}`,
        {
          active: activeStatus === stat.status,
        },
      ]"
      :aria-pressed="activeStatus === stat.status"
      :disabled="disabled"
      @click="emit('select', stat.status)"
    >
      <span class="stat-label">
        {{ stat.label }}
      </span>

      <strong class="stat-value">
        {{ counts[stat.status]?.toLocaleString("en-CA") ?? "—" }}
      </strong>

      <span class="stat-description">
        {{ stat.description }}
      </span>
    </button>
  </div>
</template>

<style scoped>
.moderation-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-5);
}

.moderation-stat {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-2);

  min-width: 0;
  padding: clamp(1rem, 3vw, 1.75rem);

  background: var(--color-surface-raised);
  color: var(--color-text);

  border: 1px solid var(--color-border);
  border-top: 3px solid var(--color-pink);
  border-radius: var(--radius-lg);

  box-shadow: var(--shadow-sm);

  text-align: left;

  transition:
    background var(--transition-fast),
    border-color var(--transition-fast),
    box-shadow var(--transition-fast);
}

.moderation-stat:hover:not(:disabled) {
  border-color: var(--color-border-strong);
  border-top-color: var(--color-pink);
  box-shadow: var(--shadow-md);
}

.moderation-stat.active {
  background: var(--color-blush);
  border-color: var(--color-primary);
  border-top-color: var(--color-pink);
}

.stat-label {
  color: var(--color-primary);
  font-size: var(--font-size-sm);
  font-weight: 600;
}

.stat-value {
  font-family: var(--font-heading);
  font-size: clamp(2.5rem, 5vw, 3.5rem);
  font-weight: 600;
  line-height: 1.1;
}

.moderation-stat--pending .stat-value {
  color: var(--color-warning);
}

.moderation-stat--approved .stat-value {
  color: var(--color-success);
}

.moderation-stat--rejected .stat-value {
  color: var(--color-danger);
}

.stat-description {
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
}

@media (max-width: 640px) {
  .moderation-stats {
    grid-template-columns: 1fr;
    gap: var(--space-3);
  }
}
</style>

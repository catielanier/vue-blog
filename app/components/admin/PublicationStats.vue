<script setup lang="ts">
import type { PublicationStatus } from "../../types/post";

defineProps<{
  counts: Record<PublicationStatus, number | null>;
  activeStatus: PublicationStatus | "all";
  loading?: boolean;
}>();

const emit = defineEmits<{
  select: [status: PublicationStatus];
}>();

const stats = [
  {
    status: "published",
    label: "Published",
    description: "Available to readers",
  },
  {
    status: "draft",
    label: "Drafts",
    description: "Works in progress",
  },
  {
    status: "scheduled",
    label: "Scheduled",
    description: "Upcoming publications",
  },
] as const;
</script>

<template>
  <div class="publication-stats" :aria-busy="loading">
    <button
      v-for="stat in stats"
      :key="stat.status"
      type="button"
      class="stat-card"
      :class="{
        active: activeStatus === stat.status,
      }"
      :aria-pressed="activeStatus === stat.status"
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
.publication-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));

  gap: var(--space-5);
}

.stat-card {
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

.stat-card:hover {
  border-color: var(--color-border-strong);
  border-top-color: var(--color-pink);
  box-shadow: var(--shadow-md);
}

.stat-card.active {
  background: var(--color-blush);
  border-color: var(--color-primary);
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

.stat-description {
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
}

@media (max-width: 640px) {
  .publication-stats {
    grid-template-columns: 1fr;
    gap: var(--space-3);
  }
}
</style>

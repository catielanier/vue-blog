<script setup lang="ts">
import type { PublicationStatus } from "../../types/post";

import { formatPublicationStatus } from "../../utils/writing-desk";

defineProps<{
  status: PublicationStatus;
}>();
</script>

<template>
  <span class="publication-badge" :class="`publication-badge--${status}`">
    <span class="status-dot" aria-hidden="true" />

    {{ formatPublicationStatus(status) }}
  </span>
</template>

<style scoped>
.publication-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);

  padding: var(--space-1) var(--space-3);

  border: 1px solid transparent;
  border-radius: var(--radius-full);

  font-size: var(--font-size-xs);
  font-weight: 500;
  line-height: 1.5;

  white-space: nowrap;
}

.status-dot {
  width: 6px;
  height: 6px;

  flex-shrink: 0;

  border-radius: 50%;
  background: currentColor;
}

.publication-badge--draft {
  background: var(--color-blush);
  color: var(--color-primary);
  border-color: var(--color-border);
}

.publication-badge--published {
  background: var(--color-success-bg);
  color: var(--color-success);
}

.publication-badge--scheduled {
  background: var(--color-info-bg);
  color: var(--color-info);
}
</style>

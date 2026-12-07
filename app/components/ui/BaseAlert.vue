<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: "info" | "success" | "warning" | "danger";
    title?: string;
  }>(),
  {
    variant: "info",
    title: undefined,
  },
);
</script>

<template>
  <div
    :class="['alert', `alert--${variant}`]"
    :role="variant === 'danger' ? 'alert' : 'status'"
  >
    <p v-if="title" class="alert-title">
      {{ title }}
    </p>

    <div class="alert-content">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.alert {
  padding: var(--space-4);
  border: 1px solid transparent;
  border-inline-start: 3px solid currentColor;
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
}

.alert--info {
  color: var(--color-info);
  background: var(--color-info-bg);
}

.alert--success {
  color: var(--color-success);
  background: var(--color-success-bg);
}

.alert--warning {
  color: var(--color-warning);
  background: var(--color-warning-bg);
}

.alert--danger {
  color: var(--color-danger);
  background: var(--color-danger-bg);
}

.alert-title {
  font-weight: 600;
  margin-bottom: var(--space-1);
}

.alert-content :deep(p:last-child) {
  margin-bottom: 0;
}
</style>

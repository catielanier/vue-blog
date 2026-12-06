<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: "primary" | "secondary" | "ghost" | "danger";
    size?: "sm" | "md" | "lg";
    type?: "button" | "submit" | "reset";
    disabled?: boolean;
    loading?: boolean;
    block?: boolean;
  }>(),
  {
    variant: "primary",
    size: "md",
    type: "button",
    disabled: false,
    loading: false,
    block: false,
  },
);
</script>

<template>
  <button
    :type="type"
    :class="[
      'base-button',
      `base-button--${variant}`,
      `base-button--${size}`,
      { 'base-button--block': block },
    ]"
    :disabled="disabled || loading"
    :aria-busy="loading"
  >
    <span v-if="loading" class="spinner" aria-hidden="true" />

    <slot />
  </button>
</template>

<style scoped>
.base-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  font-weight: 500;
  line-height: 1.4;

  transition:
    background var(--transition-fast),
    color var(--transition-fast),
    border-color var(--transition-fast);
}

.base-button--primary {
  background: var(--color-primary);
  color: var(--color-primary-text);
}

.base-button--primary:not(:disabled):hover {
  background: var(--color-primary-hover);
}

.base-button--secondary {
  background: transparent;
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.base-button--secondary:not(:disabled):hover {
  background: var(--color-blush);
}

.base-button--ghost {
  background: transparent;
  color: var(--color-primary);
}

.base-button--ghost:not(:disabled):hover {
  background: var(--color-blush);
}

.base-button--danger {
  background: var(--color-danger);
  color: white;
}

.base-button--danger:not(:disabled):hover {
  background: #843242;
}

.base-button--sm {
  font-size: var(--font-size-sm);
  padding: var(--space-2) var(--space-3);
  min-height: 36px;
}

.base-button--md {
  font-size: var(--font-size-base);
  padding: var(--space-3) var(--space-5);
  min-height: 44px;
}

.base-button--lg {
  font-size: var(--font-size-lg);
  padding: var(--space-4) var(--space-6);
  min-height: 52px;
}

.base-button--block {
  width: 100%;
}

.spinner {
  width: 1em;
  height: 1em;
  flex-shrink: 0;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin 700ms linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>

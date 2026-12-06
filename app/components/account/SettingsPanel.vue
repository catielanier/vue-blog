<script setup lang="ts">
defineProps<{
  title: string;
  description?: string;
}>();
</script>

<template>
  <section class="settings-panel">
    <header class="settings-heading">
      <h2>{{ title }}</h2>

      <p v-if="description" class="text-muted">
        {{ description }}
      </p>
    </header>

    <div class="settings-content">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.settings-panel {
  display: flex;
  flex-direction: column;
  min-width: 0;

  padding: clamp(1.25rem, 3vw, 2rem);

  background: var(--color-surface-raised);

  border: 1px solid var(--color-border);
  border-top: 3px solid var(--color-pink);
  border-radius: var(--radius-lg);

  box-shadow: var(--shadow-sm);
}

.settings-heading {
  margin-bottom: var(--space-6);
}

.settings-heading h2 {
  font-size: clamp(1.75rem, 3vw, 2.25rem);
  margin-bottom: var(--space-2);
}

.settings-heading p {
  margin: 0;
  font-size: var(--font-size-sm);
}

.settings-content {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}
</style>

<script setup lang="ts">
defineProps<{
  title: string;
  description: string;
  eyebrow?: string;
}>();
</script>

<template>
  <section class="auth-section">
    <div class="container">
      <div class="auth-panel">
        <header class="auth-heading">
          <p class="eyebrow">
            {{ eyebrow ?? "The journal" }}
          </p>

          <h1>{{ title }}</h1>

          <p class="text-muted">
            {{ description }}
          </p>
        </header>

        <div class="auth-content">
          <slot />
        </div>

        <footer v-if="$slots.footer" class="auth-footer">
          <slot name="footer" />
        </footer>
      </div>

      <div class="return-link">
        <NuxtLink to="/#articles">
          <span aria-hidden="true">←</span>
          Back to writing
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.auth-section {
  padding-block: clamp(2rem, 6vw, 5rem);
}

.auth-panel {
  max-width: var(--form-width);
  margin-inline: auto;

  padding: clamp(1.5rem, 4vw, 2.5rem);

  background: var(--color-surface-raised);

  border: 1px solid var(--color-border);
  border-top: 3px solid var(--color-pink);
  border-radius: var(--radius-lg);

  box-shadow: var(--shadow-md);
}

.auth-heading {
  text-align: center;
  margin-bottom: var(--space-8);
}

.auth-heading .eyebrow {
  margin-bottom: var(--space-3);
}

.auth-heading h1 {
  font-size: clamp(2.5rem, 5vw, 3.25rem);
  margin-bottom: var(--space-3);
}

.auth-heading p:last-child {
  margin-bottom: 0;
  font-size: var(--font-size-sm);
}

.auth-content {
  min-width: 0;
}

.auth-footer {
  margin-top: var(--space-6);
  padding-top: var(--space-5);

  border-top: 1px solid var(--color-border);

  text-align: center;
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
}

.auth-footer :deep(p) {
  margin: 0;
}

.return-link {
  margin-top: var(--space-6);
  text-align: center;
}

.return-link a {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);

  font-size: var(--font-size-sm);
  font-weight: 500;
  text-decoration: none;
}
</style>
